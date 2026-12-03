create table if not exists public.orders(
 id uuid primary key default gen_random_uuid(),
 game text not null, package_name text not null, player_id text not null,
 payment_method text not null, amount_lkr numeric(12,2) not null check(amount_lkr>0),
 payment_reference text,
 status text not null default 'Pending' check(status in('Pending','Approved','Completed','Rejected')),
 created_at timestamptz not null default now()
);
alter table public.orders enable row level security;

create policy "Public can submit pending orders" on public.orders
for insert to anon,authenticated
with check(status='Pending' and amount_lkr>0);

-- Replace YOUR_ADMIN_EMAIL_HERE with the exact email used for your private admin login.
create policy "Only store owner can read orders" on public.orders
for select to authenticated
using ((auth.jwt()->>'email') = 'YOUR_ADMIN_EMAIL_HERE');

create policy "Only store owner can update orders" on public.orders
for update to authenticated
using ((auth.jwt()->>'email') = 'YOUR_ADMIN_EMAIL_HERE')
with check ((auth.jwt()->>'email') = 'YOUR_ADMIN_EMAIL_HERE');
