-- Interest list: a batch can wait until enough kids sign up before it starts.
-- min_kids null = starts right away (old behaviour). Once active sign-ups reach min_kids,
-- started_at is set automatically and fees become payable from then on.

alter table public.programs
  add column min_kids int check (min_kids between 2 and 100),
  add column started_at timestamptz;

-- Existing batches have already started.
update public.programs set started_at = created_at where started_at is null;

-- Start a waiting batch if it has enough kids. Called after sign-ups and after the coach edits the batch.
create function public.maybe_start_program(p_program_id uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update programs p set started_at = now()
  where p.id = p_program_id and p.started_at is null
    and (p.min_kids is null
         or (select count(*) from enrollments e where e.program_id = p.id and e.status = 'active') >= p.min_kids);
end $$;
revoke all on function public.maybe_start_program(uuid) from public;
grant execute on function public.maybe_start_program(uuid) to authenticated;

-- Public sign-up page: add the interest-list fields.
drop function public.get_public_program(text);
create function public.get_public_program(p_slug text)
returns table (
  slug text, kind public.program_kind, title text, activity text, society text, venue text,
  description text, schedule text, start_date date, end_date date, age_min int, age_max int,
  fee_rupees int, fee_period public.fee_period, seats int, seats_taken int, is_open boolean,
  coach_name text, coach_phone text, min_kids int, started boolean
)
language sql stable security definer set search_path = public as $$
  select p.slug, p.kind, p.title, p.activity, p.society, p.venue, p.description, p.schedule,
         p.start_date, p.end_date, p.age_min, p.age_max, p.fee_rupees, p.fee_period, p.seats,
         (select count(*)::int from enrollments e where e.program_id = p.id and e.status = 'active'),
         p.is_open, c.name, c.phone, p.min_kids, p.started_at is not null
  from programs p join coaches c on c.id = p.coach_id
  where p.slug = p_slug;
$$;
revoke all on function public.get_public_program(text) from public;
grant execute on function public.get_public_program(text) to anon, authenticated;

-- Registering a child may start the batch.
create or replace function public.register_child(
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

  perform maybe_start_program(v_program.id);
  return v_token;
end $$;

-- Parent page: add the interest-list fields.
drop function public.get_registration(text);
create function public.get_registration(p_token text)
returns table (
  child_name text, parent_name text, status public.enrollment_status, created_at timestamptz,
  program_slug text, program_title text, kind public.program_kind, society text, venue text,
  schedule text, start_date date, end_date date, fee_rupees int, fee_period public.fee_period,
  fee_due_day int, coach_name text, coach_phone text, upi_id text, upi_name text,
  min_kids int, started_at timestamptz, kids_count int
)
language sql stable security definer set search_path = public as $$
  select e.child_name, e.parent_name, e.status, e.created_at,
         p.slug, p.title, p.kind, p.society, p.venue, p.schedule, p.start_date, p.end_date,
         p.fee_rupees, p.fee_period, p.fee_due_day, c.name, c.phone, c.upi_id, c.upi_name,
         p.min_kids, p.started_at,
         (select count(*)::int from enrollments x where x.program_id = p.id and x.status = 'active')
  from enrollments e join programs p on p.id = e.program_id join coaches c on c.id = p.coach_id
  where e.access_token = p_token;
$$;
revoke all on function public.get_registration(text) from public;
grant execute on function public.get_registration(text) to anon, authenticated;

-- No payments until the batch has started.
create or replace function public.claim_payment(p_token text, p_period text, p_ref text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare
  v_e enrollments%rowtype;
  v_p programs%rowtype;
begin
  select * into v_e from enrollments where access_token = p_token;
  if not found then raise exception 'Registration not found'; end if;
  select * into v_p from programs where id = v_e.program_id;
  if v_p.started_at is null then raise exception 'This batch has not started yet'; end if;
  if (v_p.fee_period = 'one_time') <> (p_period = 'once') then raise exception 'Invalid period'; end if;
  insert into payments (enrollment_id, program_id, period, amount, status, ref)
  values (v_e.id, v_e.program_id, p_period, v_p.fee_rupees, 'claimed', left(trim(coalesce(p_ref, '')), 40))
  on conflict (enrollment_id, period) do nothing;
end $$;
