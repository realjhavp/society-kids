-- Society Kids: core schema
-- Coaches sign in (Supabase Auth). Parents never sign in: they register through a
-- public program link and get a private registration link (access_token).
-- Public access goes only through the SECURITY DEFINER functions at the bottom.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables

create table public.coaches (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  phone text not null default '',        -- 10-digit Indian mobile, for parents to contact
  upi_id text not null default '',       -- e.g. name@okhdfcbank
  upi_name text not null default '',     -- payee name shown in UPI apps
  created_at timestamptz not null default now()
);

create type public.program_kind as enum ('batch', 'camp');
create type public.fee_period as enum ('month', 'one_time');

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  slug text not null unique,
  kind public.program_kind not null default 'batch',
  title text not null,
  activity text not null default '',
  society text not null default '',
  venue text not null default '',
  description text not null default '',
  schedule text not null default '',     -- free text, e.g. "Sat & Sun, 7-8 AM"
  start_date date,
  end_date date,
  age_min int check (age_min is null or age_min between 1 and 18),
  age_max int check (age_max is null or age_max between 1 and 18),
  fee_rupees int not null check (fee_rupees >= 0),
  fee_period public.fee_period not null default 'month',
  seats int check (seats is null or seats > 0),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);
create index programs_coach_idx on public.programs (coach_id);

create type public.enrollment_status as enum ('active', 'cancelled');
create type public.payment_status as enum ('unpaid', 'claimed', 'paid');

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete cascade,
  access_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  child_name text not null check (length(child_name) between 1 and 80),
  child_age int check (child_age is null or child_age between 1 and 18),
  parent_name text not null check (length(parent_name) between 1 and 80),
  parent_phone text not null check (parent_phone ~ '^[6-9][0-9]{9}$'),
  flat text not null default '',          -- tower / flat number
  notes text not null default '',
  status public.enrollment_status not null default 'active',
  payment_status public.payment_status not null default 'unpaid',
  payment_ref text not null default '',   -- UPI transaction / UTR the parent entered
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index enrollments_program_idx on public.enrollments (program_id);

create table public.attendance (
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  day date not null,
  present boolean not null,
  primary key (enrollment_id, day)
);
create index attendance_program_day_idx on public.attendance (program_id, day);

-- ---------------------------------------------------------------- RLS (coach side)

-- Projects created with "grant API access to new tables" off need explicit grants.
-- Only signed-in coaches touch tables directly; RLS below limits them to their own rows.
grant usage on schema public to anon, authenticated;
revoke all on public.coaches, public.programs, public.enrollments, public.attendance from anon;
grant select, insert, update, delete on public.coaches, public.programs, public.enrollments, public.attendance to authenticated;

alter table public.coaches enable row level security;
alter table public.programs enable row level security;
alter table public.enrollments enable row level security;
alter table public.attendance enable row level security;

create policy coaches_own on public.coaches
  for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy programs_own on public.programs
  for all to authenticated
  using (coach_id = auth.uid()) with check (coach_id = auth.uid());

create policy enrollments_own on public.enrollments
  for all to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid()))
  with check (exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid()));

create policy attendance_own on public.attendance
  for all to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid()))
  with check (
    exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid())
    and exists (select 1 from public.enrollments e where e.id = enrollment_id and e.program_id = attendance.program_id)
  );

-- Create the coach row on first sign-in.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.coaches (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- public functions (parents)

-- Program details for the public sign-up page.
create function public.get_public_program(p_slug text)
returns table (
  slug text, kind public.program_kind, title text, activity text, society text, venue text,
  description text, schedule text, start_date date, end_date date, age_min int, age_max int,
  fee_rupees int, fee_period public.fee_period, seats int, seats_taken int, is_open boolean,
  coach_name text, coach_phone text
)
language sql stable security definer set search_path = public as $$
  select p.slug, p.kind, p.title, p.activity, p.society, p.venue, p.description, p.schedule,
         p.start_date, p.end_date, p.age_min, p.age_max, p.fee_rupees, p.fee_period, p.seats,
         (select count(*)::int from enrollments e where e.program_id = p.id and e.status = 'active'),
         p.is_open, c.name, c.phone
  from programs p join coaches c on c.id = p.coach_id
  where p.slug = p_slug;
$$;

-- Register a child. Returns the private access token for the parent's registration page.
create function public.register_child(
  p_slug text, p_child_name text, p_child_age int, p_parent_name text,
  p_parent_phone text, p_flat text, p_notes text
) returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  v_program programs%rowtype;
  v_taken int;
  v_token text;
begin
  select * into v_program from programs where slug = p_slug for update;
  if not found then raise exception 'Program not found'; end if;
  if not v_program.is_open then raise exception 'Registrations are closed'; end if;

  if v_program.seats is not null then
    select count(*) into v_taken from enrollments where program_id = v_program.id and status = 'active';
    if v_taken >= v_program.seats then raise exception 'This program is full'; end if;
  end if;

  insert into enrollments (program_id, child_name, child_age, parent_name, parent_phone, flat, notes)
  values (v_program.id, trim(p_child_name), p_child_age, trim(p_parent_name),
          right(regexp_replace(p_parent_phone, '\D', '', 'g'), 10),
          left(trim(coalesce(p_flat, '')), 40), left(trim(coalesce(p_notes, '')), 500))
  returning access_token into v_token;
  return v_token;
end $$;

-- The parent's view of a registration, including what they need to pay.
create function public.get_registration(p_token text)
returns table (
  child_name text, parent_name text, status public.enrollment_status,
  payment_status public.payment_status, payment_ref text, created_at timestamptz,
  program_slug text, program_title text, kind public.program_kind, society text, venue text,
  schedule text, start_date date, fee_rupees int, fee_period public.fee_period,
  coach_name text, coach_phone text, upi_id text, upi_name text
)
language sql stable security definer set search_path = public as $$
  select e.child_name, e.parent_name, e.status, e.payment_status, e.payment_ref, e.created_at,
         p.slug, p.title, p.kind, p.society, p.venue, p.schedule, p.start_date, p.fee_rupees,
         p.fee_period, c.name, c.phone, c.upi_id, c.upi_name
  from enrollments e join programs p on p.id = e.program_id join coaches c on c.id = p.coach_id
  where e.access_token = p_token;
$$;

-- Parent says "I've paid" and leaves the UPI reference. The coach confirms it.
create function public.claim_payment(p_token text, p_ref text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update enrollments
     set payment_status = 'claimed', payment_ref = left(trim(coalesce(p_ref, '')), 40)
   where access_token = p_token and payment_status = 'unpaid';
end $$;

revoke all on function public.get_public_program(text) from public;
revoke all on function public.register_child(text, text, int, text, text, text, text) from public;
revoke all on function public.get_registration(text) from public;
revoke all on function public.claim_payment(text, text) from public;
grant execute on function public.get_public_program(text) to anon, authenticated;
grant execute on function public.register_child(text, text, int, text, text, text, text) to anon, authenticated;
grant execute on function public.get_registration(text) to anon, authenticated;
grant execute on function public.claim_payment(text, text) to anon, authenticated;
