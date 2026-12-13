-- Coach subscription: Free for everyone, Pro unlocks receipts and income reports.
-- Coaches pay the Society Kids owner by UPI and enter the reference; the admin
-- (one Google account) approves it, which extends pro_until.

alter table public.coaches add column pro_until date;

-- Who can run the admin screen.
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'realjhavp@gmail.com';
$$;

-- Coaches can edit their own profile, but not their plan.
create or replace function public.protect_plan() returns trigger
language plpgsql as $$
begin
  if new.pro_until is distinct from old.pro_until and not public.is_admin() then
    new.pro_until := old.pro_until;
  end if;
  return new;
end $$;
create trigger coaches_protect_plan before update on public.coaches
  for each row execute function public.protect_plan();

create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  months int not null check (months in (1, 12)),
  amount int not null check (amount > 0),
  ref text not null default '' check (length(ref) <= 40),
  status text not null default 'claimed' check (status in ('claimed', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index subscription_payments_coach_idx on public.subscription_payments (coach_id);

alter table public.subscription_payments enable row level security;
grant select on public.subscription_payments to authenticated;
revoke all on public.subscription_payments from anon;
create policy subscription_payments_own on public.subscription_payments
  for select to authenticated using (coach_id = auth.uid());

-- Coach says "I've paid" for 1 or 12 months. Price is fixed here, not by the client.
create or replace function public.claim_subscription(p_months int, p_ref text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if p_months not in (1, 12) then raise exception 'Invalid plan'; end if;
  if exists (select 1 from subscription_payments where coach_id = auth.uid() and status = 'claimed') then
    raise exception 'You already have a payment waiting for confirmation';
  end if;
  insert into subscription_payments (coach_id, months, amount, ref)
  values (auth.uid(), p_months, case when p_months = 12 then 2990 else 299 end, left(trim(coalesce(p_ref, '')), 40));
end $$;
revoke all on function public.claim_subscription(int, text) from public;
grant execute on function public.claim_subscription(int, text) to authenticated;

-- Admin: every coach with their plan, usage and any pending payment.
create or replace function public.admin_coaches()
returns table (
  id uuid, name text, email text, phone text, created_at timestamptz, pro_until date,
  batches int, kids int, pending_id uuid, pending_months int, pending_amount int, pending_ref text, pending_at timestamptz
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  return query
  select c.id, c.name, u.email::text, c.phone, c.created_at, c.pro_until,
         (select count(*)::int from programs p where p.coach_id = c.id),
         (select count(*)::int from enrollments e join programs p on p.id = e.program_id where p.coach_id = c.id and e.status = 'active'),
         sp.id, sp.months, sp.amount, sp.ref, sp.created_at
  from coaches c
  join auth.users u on u.id = c.id
  left join lateral (
    select * from subscription_payments s where s.coach_id = c.id and s.status = 'claimed' order by s.created_at limit 1
  ) sp on true
  order by sp.created_at nulls last, c.created_at desc;
end $$;
revoke all on function public.admin_coaches() from public;
grant execute on function public.admin_coaches() to authenticated;

-- Admin: approve or reject a coach's payment. Approval adds the months to Pro.
create or replace function public.admin_decide_payment(p_id uuid, p_approve boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
declare v subscription_payments%rowtype;
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  select * into v from subscription_payments where id = p_id and status = 'claimed' for update;
  if not found then raise exception 'Payment not found'; end if;
  update subscription_payments set status = case when p_approve then 'approved' else 'rejected' end, decided_at = now() where id = p_id;
  if p_approve then
    update coaches
       set pro_until = (greatest(coalesce(pro_until, current_date), current_date) + make_interval(months => v.months))::date
     where id = v.coach_id;
  end if;
end $$;
revoke all on function public.admin_decide_payment(uuid, boolean) from public;
grant execute on function public.admin_decide_payment(uuid, boolean) to authenticated;

-- Admin: give or remove Pro by hand (pilot coaches get it free). null removes it.
create or replace function public.admin_set_pro(p_coach uuid, p_until date) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  update coaches set pro_until = p_until where id = p_coach;
end $$;
revoke all on function public.admin_set_pro(uuid, date) from public;
grant execute on function public.admin_set_pro(uuid, date) to authenticated;

-- Parent receipt for a confirmed payment. Only for coaches on Pro.
create or replace function public.get_receipt(p_token text, p_period text)
returns table (
  child_name text, parent_name text, program_title text, society text, coach_name text, coach_phone text,
  upi_id text, period text, amount int, ref text, paid_at timestamptz, receipt_no text
)
language sql stable security definer set search_path = public as $$
  select e.child_name, e.parent_name, p.title, p.society, c.name, c.phone, c.upi_id,
         pm.period, pm.amount, pm.ref, pm.paid_at,
         upper(substr(replace(pm.id::text, '-', ''), 1, 8))
  from payments pm
  join enrollments e on e.id = pm.enrollment_id
  join programs p on p.id = pm.program_id
  join coaches c on c.id = p.coach_id
  where e.access_token = p_token and pm.period = p_period and pm.status = 'paid'
    and c.pro_until >= (now() at time zone 'Asia/Kolkata')::date;
$$;
revoke all on function public.get_receipt(text, text) from public;
grant execute on function public.get_receipt(text, text) to anon, authenticated;

-- Parent page: does this coach offer receipts?
create or replace function public.registration_has_receipts(p_token text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(c.pro_until >= (now() at time zone 'Asia/Kolkata')::date, false)
  from enrollments e join programs p on p.id = e.program_id join coaches c on c.id = p.coach_id
  where e.access_token = p_token;
$$;
revoke all on function public.registration_has_receipts(text) from public;
grant execute on function public.registration_has_receipts(text) to anon, authenticated;
