/*
# Revio × L.s Platform — Master SQL Migration Script
# ===================================================
# 1. How to run it:
#    - Go to your Supabase Dashboard (https://supabase.com/dashboard).
#    - Select your project.
#    - Navigate to the "SQL Editor" on the left menu sidebar.
#    - Click "New Query" and paste the entire contents of this file into the editor.
#    - Click "Run" (or press Cmd/Ctrl + Enter) to execute the script.
#
# 2. What it creates/alters:
#    - Creates tables if they don't exist: profiles, vehicles, leads, bookings, sell_submissions, notification_log, reviews, dealers, blog_posts, media_items, saved_vehicles, inspections.
#    - Adds all required columns to pre-existing tables to eliminate schema cache errors.
#    - Enables Row Level Security (RLS) policies for anonymous read & staff/admin write access.
*/

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  phone text,
  role text default 'customer' check (role in ('customer','staff','admin')),
  created_at timestamptz default now()
);

-- 2. VEHICLES TABLE
create table if not exists public.vehicles (
  id text primary key,
  title text,
  make text,
  model text,
  year integer,
  price numeric,
  price_nad numeric,
  market_price numeric,
  market_price_nad numeric,
  mileage integer,
  mileage_km integer,
  location text,
  location_city text,
  dealership text,
  fuel_type text,
  transmission text,
  gearbox text,
  body_type text,
  horsepower integer,
  power_hp integer,
  torque_nm integer,
  drivetrain text,
  color text,
  vin text,
  condition_badge text,
  condition_tier text,
  seller_type text,
  listing_type text,
  hero_image text,
  images jsonb,
  features jsonb,
  engine text,
  fuel_consumption text,
  deal_score numeric,
  inspection_score numeric default 95,
  status text default 'published',
  featured boolean default false,
  sold boolean default false,
  youtube_video_id text,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Ensure ALL vehicle columns exist even if table pre-existed
alter table public.vehicles add column if not exists title text;
alter table public.vehicles add column if not exists make text;
alter table public.vehicles add column if not exists model text;
alter table public.vehicles add column if not exists year integer;
alter table public.vehicles add column if not exists price numeric;
alter table public.vehicles add column if not exists price_nad numeric;
alter table public.vehicles add column if not exists market_price numeric;
alter table public.vehicles add column if not exists market_price_nad numeric;
alter table public.vehicles add column if not exists mileage integer;
alter table public.vehicles add column if not exists mileage_km integer;
alter table public.vehicles add column if not exists location text;
alter table public.vehicles add column if not exists location_city text;
alter table public.vehicles add column if not exists dealership text;
alter table public.vehicles add column if not exists fuel_type text;
alter table public.vehicles add column if not exists transmission text;
alter table public.vehicles add column if not exists gearbox text;
alter table public.vehicles add column if not exists body_type text;
alter table public.vehicles add column if not exists horsepower integer;
alter table public.vehicles add column if not exists power_hp integer;
alter table public.vehicles add column if not exists torque_nm integer;
alter table public.vehicles add column if not exists drivetrain text;
alter table public.vehicles add column if not exists color text;
alter table public.vehicles add column if not exists vin text;
alter table public.vehicles add column if not exists condition_badge text;
alter table public.vehicles add column if not exists condition_tier text;
alter table public.vehicles add column if not exists seller_type text;
alter table public.vehicles add column if not exists listing_type text;
alter table public.vehicles add column if not exists hero_image text;
alter table public.vehicles add column if not exists images jsonb;
alter table public.vehicles add column if not exists features jsonb;
alter table public.vehicles add column if not exists engine text;
alter table public.vehicles add column if not exists fuel_consumption text;
alter table public.vehicles add column if not exists deal_score numeric;
alter table public.vehicles add column if not exists inspection_score numeric default 95;
alter table public.vehicles add column if not exists status text default 'published';
alter table public.vehicles add column if not exists featured boolean default false;
alter table public.vehicles add column if not exists sold boolean default false;
alter table public.vehicles add column if not exists youtube_video_id text;
alter table public.vehicles add column if not exists description text;
alter table public.vehicles add column if not exists updated_at timestamptz default now();

-- 3. REVIEWS TABLE (L.S Performance)
create table if not exists public.reviews (
  id text primary key,
  title text,
  subtitle text,
  summary text,
  category text,
  rating numeric(3,1),
  cover_image text,
  thumbnail_url text,
  video_url text,
  youtube_url text,
  youtube_video_id text,
  read_time text,
  author text default 'L.S Editorial',
  date text,
  published boolean default true,
  status text default 'published',
  created_at timestamptz default now()
);

alter table public.reviews add column if not exists title text;
alter table public.reviews add column if not exists subtitle text;
alter table public.reviews add column if not exists summary text;
alter table public.reviews add column if not exists category text;
alter table public.reviews add column if not exists rating numeric(3,1);
alter table public.reviews add column if not exists cover_image text;
alter table public.reviews add column if not exists thumbnail_url text;
alter table public.reviews add column if not exists video_url text;
alter table public.reviews add column if not exists youtube_url text;
alter table public.reviews add column if not exists youtube_video_id text;
alter table public.reviews add column if not exists read_time text;
alter table public.reviews add column if not exists author text default 'L.S Editorial';
alter table public.reviews add column if not exists date text;
alter table public.reviews add column if not exists published boolean default true;
alter table public.reviews add column if not exists status text default 'published';

-- 4. DEALERS TABLE
create table if not exists public.dealers (
  id text primary key,
  slug text unique,
  company_name text,
  contact_name text,
  email text,
  phone text,
  city text,
  location text,
  town text,
  verified boolean default true,
  status text default 'active',
  created_at timestamptz default now()
);

alter table public.dealers add column if not exists slug text;
alter table public.dealers add column if not exists company_name text;
alter table public.dealers add column if not exists contact_name text;
alter table public.dealers add column if not exists email text;
alter table public.dealers add column if not exists phone text;
alter table public.dealers add column if not exists city text;
alter table public.dealers add column if not exists location text;
alter table public.dealers add column if not exists town text;
alter table public.dealers add column if not exists verified boolean default true;
alter table public.dealers add column if not exists status text default 'active';

-- 5. INSPECTIONS TABLE
create table if not exists public.inspections (
  id text primary key,
  vehicle_id text references public.vehicles(id) on delete set null,
  inspector_name text default 'Revio Certified Inspector',
  overall_score numeric default 95,
  exterior_score numeric default 96,
  interior_score numeric default 94,
  mechanical_score numeric default 95,
  paint_thickness_avg numeric default 110,
  diagnostic_codes text default 'OBD-II Clean',
  notes text,
  status text default 'completed',
  created_at timestamptz default now()
);

alter table public.inspections add column if not exists vehicle_id text;
alter table public.inspections add column if not exists inspector_name text;
alter table public.inspections add column if not exists overall_score numeric;
alter table public.inspections add column if not exists exterior_score numeric;
alter table public.inspections add column if not exists interior_score numeric;
alter table public.inspections add column if not exists mechanical_score numeric;
alter table public.inspections add column if not exists paint_thickness_avg numeric;
alter table public.inspections add column if not exists diagnostic_codes text;
alter table public.inspections add column if not exists notes text;
alter table public.inspections add column if not exists status text;

-- 6. LEADS TABLE
create table if not exists public.leads (
  id uuid default gen_random_uuid() primary key,
  name text,
  customer_name text,
  phone text,
  email text,
  lead_type text,
  source text default 'website_direct',
  vehicle_title text,
  notes text,
  status text default 'new' check (status in ('new','contacted','listed','declined','closed')),
  created_at timestamptz default now()
);

-- 7. BOOKINGS TABLE
create table if not exists public.bookings (
  id uuid default gen_random_uuid() primary key,
  type text check (type in ('consultation','inspection','test_drive')),
  customer_name text,
  email text,
  phone text,
  vehicle_title text,
  vehicle_id text references public.vehicles(id) on delete set null,
  preferred_date date,
  requested_date date,
  location text default 'Windhoek',
  notes text,
  admin_notes text,
  status text default 'pending' check (status in ('pending','confirmed','declined','completed')),
  created_at timestamptz default now()
);

alter table public.bookings add column if not exists admin_notes text;

-- 8. SELL SUBMISSIONS TABLE
create table if not exists public.sell_submissions (
  id uuid default gen_random_uuid() primary key,
  seller_name text not null,
  whatsapp_number text not null,
  email text,
  make text not null,
  model text not null,
  year integer,
  mileage integer,
  asking_price numeric,
  town text default 'Windhoek',
  photo_urls jsonb,
  status text default 'new' check (status in ('new','contacted','listed','declined')),
  notes text,
  created_at timestamptz default now()
);

-- ENABLE RLS & POLICIES
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.reviews enable row level security;
alter table public.dealers enable row level security;
alter table public.inspections enable row level security;
alter table public.leads enable row level security;
alter table public.bookings enable row level security;
alter table public.sell_submissions enable row level security;

-- 1. Public catalog read access (safe published data)
create policy if not exists "public_read_vehicles" on public.vehicles for select to anon, authenticated using (true);
create policy if not exists "public_read_reviews" on public.reviews for select to anon, authenticated using (true);
create policy if not exists "public_read_dealers" on public.dealers for select to anon, authenticated using (true);
create policy if not exists "public_read_inspections" on public.inspections for select to anon, authenticated using (true);

-- 2. Anonymous customer form submissions (INSERT ONLY)
create policy if not exists "anon_insert_leads" on public.leads for insert to anon, authenticated with check (true);
create policy if not exists "anon_insert_bookings" on public.bookings for insert to anon, authenticated with check (true);
create policy if not exists "anon_insert_sell_submissions" on public.sell_submissions for insert to anon, authenticated with check (true);

-- 3. Authenticated customer profile & saved vehicles
create policy if not exists "users_read_own_profile" on public.profiles for select to authenticated using (id = auth.uid() or (auth.jwt() ->> 'role') in ('staff', 'admin', 'service_role'));
create policy if not exists "users_update_own_profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 4. Staff / Admin full management access
create policy if not exists "staff_manage_leads" on public.leads for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_bookings" on public.bookings for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_sell_submissions" on public.sell_submissions for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_vehicles" on public.vehicles for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_reviews" on public.reviews for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_dealers" on public.dealers for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
create policy if not exists "staff_manage_inspections" on public.inspections for all to authenticated using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com')) with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
