-- Monthly fees: one payment record per child per month (or 'once' for one-time camps).
-- A month with no record is unpaid. Dues are computed, so nothing has to run on the 1st.

alter table public.programs
  add column fee_due_day int not null default 5 check (fee_due_day between 1 and 28);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  period text not null check (period = 'once' or period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  amount int not null check (amount >= 0),
  status text not null check (status in ('claimed', 'paid')),
  ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (enrollment_id, period)
);
create index payments_program_period_idx on public.payments (program_id, period);

-- Carry over payments recorded before this change.
insert into public.payments (enrollment_id, program_id, period, amount, status, ref, paid_at, created_at)
select e.id, e.program_id,
       case when p.fee_period = 'month'
            then to_char(greatest(coalesce(p.start_date, (e.created_at at time zone 'Asia/Kolkata')::date),
                                  (e.created_at at time zone 'Asia/Kolkata')::date), 'YYYY-MM')
            else 'once' end,
       p.fee_rupees, e.payment_status::text, e.payment_ref, e.paid_at, e.created_at
from public.enrollments e join public.programs p on p.id = e.program_id
where e.payment_status <> 'unpaid';

drop function public.get_registration(text);
drop function public.claim_payment(text, text);
alter table public.enrollments drop column payment_status, drop column payment_ref, drop column paid_at;
drop type public.payment_status;

grant select, insert, update, delete on public.payments to authenticated;
revoke all on public.payments from anon;
alter table public.payments enable row level security;
create policy payments_own on public.payments
  for all to authenticated
  using (exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid()))
  with check (
    exists (select 1 from public.programs p where p.id = program_id and p.coach_id = auth.uid())
    and exists (select 1 from public.enrollments e where e.id = enrollment_id and e.program_id = payments.program_id)
  );

-- Parent's view of a registration (payments come from get_registration_payments).
create function public.get_registration(p_token text)
returns table (
  child_name text, parent_name text, status public.enrollment_status, created_at timestamptz,
  program_slug text, program_title text, kind public.program_kind, society text, venue text,
  schedule text, start_date date, end_date date, fee_rupees int, fee_period public.fee_period,
  fee_due_day int, coach_name text, coach_phone text, upi_id text, upi_name text
)
language sql stable security definer set search_path = public as $$
  select e.child_name, e.parent_name, e.status, e.created_at,
         p.slug, p.title, p.kind, p.society, p.venue, p.schedule, p.start_date, p.end_date,
         p.fee_rupees, p.fee_period, p.fee_due_day, c.name, c.phone, c.upi_id, c.upi_name
  from enrollments e join programs p on p.id = e.program_id join coaches c on c.id = p.coach_id
  where e.access_token = p_token;
$$;

create function public.get_registration_payments(p_token text)
returns table (period text, amount int, status text, ref text, paid_at timestamptz)
language sql stable security definer set search_path = public as $$
  select pm.period, pm.amount, pm.status, pm.ref, pm.paid_at
  from payments pm join enrollments e on e.id = pm.enrollment_id
  where e.access_token = p_token
  order by pm.period desc;
$$;

-- Parent says "I've paid" for a month (or 'once'). The coach confirms it.
create function public.claim_payment(p_token text, p_period text, p_ref text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare
  v_e enrollments%rowtype;
  v_p programs%rowtype;
begin
  select * into v_e from enrollments where access_token = p_token;
  if not found then raise exception 'Registration not found'; end if;
  select * into v_p from programs where id = v_e.program_id;
  if (v_p.fee_period = 'one_time') <> (p_period = 'once') then raise exception 'Invalid period'; end if;
  insert into payments (enrollment_id, program_id, period, amount, status, ref)
  values (v_e.id, v_e.program_id, p_period, v_p.fee_rupees, 'claimed', left(trim(coalesce(p_ref, '')), 40))
  on conflict (enrollment_id, period) do nothing;
end $$;

revoke all on function public.get_registration(text) from public;
revoke all on function public.get_registration_payments(text) from public;
revoke all on function public.claim_payment(text, text, text) from public;
grant execute on function public.get_registration(text) to anon, authenticated;
grant execute on function public.get_registration_payments(text) to anon, authenticated;
grant execute on function public.claim_payment(text, text, text) to anon, authenticated;
