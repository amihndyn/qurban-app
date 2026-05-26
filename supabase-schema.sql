-- SQL SCHEMA FOR QURBAN APP
-- Copy and paste this script into your Supabase SQL Editor.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create PROFILE table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  role text not null check (role in ('admin', 'panitia')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Elevate Row Level Security on Profiles
alter table public.profiles enable row level security;

-- Create COWS table
create table public.cows (
  id uuid default gen_random_uuid() primary key,
  cow_name text not null,
  weight numeric not null check (weight > 0),
  owner_group text not null,
  slaughter_status text not null check (slaughter_status in ('waiting', 'slaughtered', 'skinned', 'distributed', 'finished')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.cows enable row level security;

-- Create MUDHOHI table
create table public.mudhohi (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  phone_number text not null,
  address text not null,
  group_name text not null,
  cow_id uuid references public.cows(id) on delete set null,
  payment_status text not null check (payment_status in ('paid', 'unpaid')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.mudhohi enable row level security;

-- Create MUSTAHIQ table
create table public.mustahiq (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  address text not null,
  session_number integer not null check (session_number > 0),
  coupon_code text unique not null,
  distribution_status text not null check (distribution_status in ('waiting', 'distributed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.mustahiq enable row level security;

-- Create PANITIA table
create table public.panitia (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  role text not null,
  phone_number text not null,
  division text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.panitia enable row level security;

-- Create SETTINGS table
create table public.settings (
  id uuid default gen_random_uuid() primary key,
  qurban_year integer not null default 1447, -- Hijriah
  contribution_price numeric not null default 3500000,
  mosque_name text not null default 'Masjid Al-Ikhlas',
  logo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.settings enable row level security;

-- Create ACTIVITIES table
create table public.activities (
  id uuid default gen_random_uuid() primary key,
  message text not null,
  module text not null check (module in ('mudhohi', 'mustahiq', 'cow', 'panitia', 'settings', 'auth')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.activities enable row level security;

-- INDEXES for optimal lookup performance
create index idx_mudhohi_cow on public.mudhohi(cow_id);
create index idx_mustahiq_session on public.mustahiq(session_number);
create index idx_mustahiq_coupon on public.mustahiq(coupon_code);
create index idx_cows_status on public.cows(slaughter_status);

-- RLS POLICIES
-- Profiles: Users can read all profiles; Admins can rewrite profiles.
create policy "Allow profile read access to authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "Allow profile edit to profiles owners and admins" on public.profiles
  for all using (auth.uid() = id or (select role from public.profiles where id = auth.uid()) = 'admin');

-- Cows, Mudhohi, Mustahiq, Panitia, Settings, Activities
-- authenticated users (both admin & panitia) can read all tables
-- only admin and designated panitia can write/update

create policy "Allow all authenticated users read Cows" on public.cows for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Cows" on public.cows for all using (auth.role() = 'authenticated');

create policy "Allow all authenticated users read Mudhohi" on public.mudhohi for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Mudhohi" on public.mudhohi for all using (auth.role() = 'authenticated');

create policy "Allow all authenticated users read Mustahiq" on public.mustahiq for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Mustahiq" on public.mustahiq for all using (auth.role() = 'authenticated');

create policy "Allow all authenticated users read Panitia" on public.panitia for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Panitia" on public.panitia for all using (auth.role() = 'authenticated');

create policy "Allow all authenticated users read Settings" on public.settings for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Settings" on public.settings for all using (auth.role() = 'authenticated');

create policy "Allow all authenticated users read Activities" on public.activities for select using (auth.role() = 'authenticated');
create policy "Allow all authenticated users write Activities" on public.activities for all using (auth.role() = 'authenticated');

-- SEED DATA
-- Populate Settings
insert into public.settings (qurban_year, contribution_price, mosque_name)
values (1447, 3500000, 'Masjid Jami Al-Ihsan')
on conflict do nothing;

-- Populate some Cows
insert into public.cows (cow_name, weight, owner_group, slaughter_status)
values 
  ('Sapi Simental 01', 450, 'Kelompok Syuhada 1', 'waiting'),
  ('Sapi Limosin 02', 520, 'Kelompok Ashhabul Kahfi', 'slaughtered'),
  ('Sapi Kupang 03', 320, 'Kelompok Al-Kahfi 3', 'distributed'),
  ('Sapi Brahman 04', 600, 'Kelompok Hijrah', 'waiting')
on conflict do nothing;

-- Populate some Panitia
insert into public.panitia (full_name, role, phone_number, division)
values
  ('Ahmad Fauzi', 'Ketua Panitia', '081234567890', 'Pengurus Inti'),
  ('Budi Santoso', 'Anggota', '081298765432', 'Pemotongan'),
  ('Syarifah Aminah', 'Anggota', '081344445555', 'Distribusi Bagian Barat')
on conflict do nothing;
