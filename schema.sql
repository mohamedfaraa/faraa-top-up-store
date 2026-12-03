-- FARAA TOP UP PREMIUM database
-- Run once in Supabase SQL Editor. Back up existing orders first.
-- This script keeps the existing public.orders table and adds missing columns/tables.

create extension if not exists pgcrypto;

alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists receipt_path text;
alter table public.orders add column if not exists updated_at timestamptz not null default now();

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text,
 role text not null default 'customer' check(role in ('customer','admin')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email,role) values(new.id,new.email,'customer')
 on conflict(id) do update set email=excluded.email;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.games(
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 icon text not null default '🎮',
 active boolean not null default true,
 sort_order integer not null default 100,
 created_at timestamptz not null default now()
);
create table if not exists public.packages(
 id uuid primary key default gen_random_uuid(),
 game_id uuid not null references public.games(id) on delete cascade,
 name text not null,
 price_lkr numeric(12,2) not null check(price_lkr>0),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.store_settings(
 key text primary key,
 value text not null default ''
);

alter table public.games enable row level security;
alter table public.packages enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;

-- Remove old permissive order policies before adding the safer policies.
drop policy if exists "Public can submit pending orders" on public.orders;
drop policy if exists "Only store owner can read orders" on public.orders;
drop policy if exists "Only store owner can update orders" on public.orders;
drop policy if exists "Customers can create own pending orders" on public.orders;
drop policy if exists "Customers can read own orders" on public.orders;
drop policy if exists "Admins can read all orders" on public.orders;
drop policy if exists "Admins can update orders" on public.orders;

drop policy if exists "Public can view active games" on public.games;
drop policy if exists "Admins manage games" on public.games;
drop policy if exists "Public can view active packages" on public.packages;
drop policy if exists "Admins manage packages" on public.packages;
drop policy if exists "Public can read store settings" on public.store_settings;
drop policy if exists "Admins manage store settings" on public.store_settings;
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Admins read profiles" on public.profiles;

create policy "Users read own profile" on public.profiles for select to authenticated using(id=auth.uid());
create policy "Admins read profiles" on public.profiles for select to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

create policy "Public can view active games" on public.games for select to anon,authenticated using(active=true or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
create policy "Admins manage games" on public.games for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

create policy "Public can view active packages" on public.packages for select to anon,authenticated using(active=true or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
create policy "Admins manage packages" on public.packages for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

create policy "Public can read store settings" on public.store_settings for select to anon,authenticated using(true);
create policy "Admins manage store settings" on public.store_settings for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

create policy "Customers can create own pending orders" on public.orders for insert to authenticated
with check(user_id=auth.uid() and status='Pending' and amount_lkr>0);
create policy "Customers can read own orders" on public.orders for select to authenticated using(user_id=auth.uid());
create policy "Admins can read all orders" on public.orders for select to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
create policy "Admins can update orders" on public.orders for update to authenticated
using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

-- Storage bucket for payment proof. Receipts are private, not public.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('payment-receipts','payment-receipts',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do nothing;
drop policy if exists "Customers upload own receipts" on storage.objects;
drop policy if exists "Customers view own receipts" on storage.objects;
drop policy if exists "Admins view receipts" on storage.objects;
create policy "Customers upload own receipts" on storage.objects for insert to authenticated
with check(bucket_id='payment-receipts' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Customers view own receipts" on storage.objects for select to authenticated
using(bucket_id='payment-receipts' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Admins view receipts" on storage.objects for select to authenticated
using(bucket_id='payment-receipts' and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

-- Seed some game names. Admin can add more games and packages from the panel.
insert into public.games(name,icon,sort_order) values
('Free Fire','🔥',1),('PUBG Mobile','🎯',2),('Mobile Legends','⚔️',3),
('Call of Duty Mobile','🪖',4),('Genshin Impact','✨',5),('Roblox','🧱',6),
('Honor of Kings','👑',7),('Other Games','🎮',99)
on conflict(name) do nothing;

-- After the customer/admin has registered once, promote the correct admin account:
-- Replace the email below with your exact Supabase Auth admin email, then run separately.
-- update public.profiles set role='admin' where lower(email)=lower('YOUR_ADMIN_EMAIL@example.com');

-- IMPORTANT: Delete/disable any old policies not listed above that grant broad access.
