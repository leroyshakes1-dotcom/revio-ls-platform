/*
# README
# ======
# 1. How to run it:
#    - Go to your Supabase Dashboard (https://supabase.com/dashboard).
#    - Select your project.
#    - Navigate to the "SQL Editor" on the left menu sidebar.
#    - Click "New Query" and paste the entire contents of this file into the editor.
#    - Click "Run" (or press Cmd/Ctrl + Enter) to execute the script.
#
# 2. What it creates/alters:
#    - Creates tables if they don't exist: profiles, vehicles, leads, bookings, sell_submissions, notification_log, reviews, dealers, blog_posts, media_items, saved_vehicles, inspections.
#    - Alters existing tables to ensure they have required new columns (e.g., `youtube_video_id` on `vehicles`, `admin_notes` on `bookings`).
#    - Sets up Row Level Security (RLS) policies for secure data access (restricting edits to staff/admin, separating customer data).
#    - Sets up an automatic trigger to create a new profile in `public.profiles` whenever a user signs up via Supabase Auth.
#
# 3. What env vars are needed:
#    - In your Next.js app, you'll need at minimum:
#      - NEXT_PUBLIC_SUPABASE_URL
#      - NEXT_PUBLIC_SUPABASE_ANON_KEY
*/

-- profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  phone text,
  role text default 'customer' check (role in ('customer','staff','admin')),
  created_at timestamptz default now()
);

-- vehicles table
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
  status text default 'published',
  featured boolean default false,
  sold boolean default false,
  youtube_video_id text,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Ensure ALL columns exist even if public.vehicles pre-existed with missing columns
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
alter table public.vehicles add column if not exists status text default 'published';
alter table public.vehicles add column if not exists featured boolean default false;
alter table public.vehicles add column if not exists sold boolean default false;
alter table public.vehicles add column if not exists youtube_video_id text;
alter table public.vehicles add column if not exists description text;
alter table public.vehicles add column if not exists updated_at timestamptz default now();

-- leads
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

-- bookings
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
  admin_notes text, -- NEW: staff internal notes
  status text default 'pending' check (status in ('pending','confirmed','declined','completed')),
  created_at timestamptz default now()
);

alter table if exists public.bookings
  add column if not exists admin_notes text;

-- sell_submissions (separate from leads for better tracking)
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
  photo_urls jsonb, -- array of uploaded image URLs
  status text default 'new' check (status in ('new','contacted','listed','declined')),
  notes text,
  created_at timestamptz default now()
);

-- notification_log
create table if not exists public.notification_log (
  id uuid default gen_random_uuid() primary key,
  related_id text, -- UUID of the related booking/lead/submission
  related_type text check (related_type in ('booking','lead','sell_submission','contact')),
  channel text check (channel in ('email','sms','webhook')),
  recipient text,
  subject text,
  status text check (status in ('sent','failed','pending')) default 'pending',
  error_message text,
  sent_at timestamptz default now()
);

-- reviews (L.S Performance)
create table if not exists public.reviews (
  id text primary key,
  title text,
  subtitle text,
  summary text,
  category text,
  rating numeric(3,1),
  cover_image text,
  video_url text,
  youtube_video_id text,
  read_time text,
  author text default 'L.S Editorial',
  date text,
  published boolean default true,
  created_at timestamptz default now()
);

-- dealers
create table if not exists public.dealers (
  id uuid default gen_random_uuid() primary key,
  company_name text,
  contact_name text,
  email text,
  phone text,
  town text,
  status text default 'active',
  created_at timestamptz default now()
);

-- blog_posts
create table if not exists public.blog_posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique,
  content text,
  excerpt text,
  cover_image text,
  published boolean default false,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- media_items
create table if not exists public.media_items (
  id uuid default gen_random_uuid() primary key,
  url text not null,
  title text,
  type text default 'image',
  created_at timestamptz default now()
);

-- saved_vehicles
create table if not exists public.saved_vehicles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  vehicle_id text references public.vehicles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, vehicle_id)
);

-- inspections
create table if not exists public.inspections (
  id uuid default gen_random_uuid() primary key,
  vehicle_id text references public.vehicles(id) on delete set null,
  customer_name text,
  phone text,
  email text,
  preferred_date date,
  location text,
  status text default 'pending',
  notes text,
  admin_notes text,
  created_at timestamptz default now()
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.leads enable row level security;
alter table public.bookings enable row level security;
alter table public.sell_submissions enable row level security;
alter table public.notification_log enable row level security;
alter table public.reviews enable row level security;
alter table public.dealers enable row level security;
alter table public.blog_posts enable row level security;
alter table public.saved_vehicles enable row level security;
alter table public.inspections enable row level security;
alter table public.media_items enable row level security;

-- vehicles: anyone can read published vehicles
create policy if not exists "public_read_vehicles"
  on public.vehicles for select
  to anon, authenticated
  using (status = 'published' or status = 'available');

-- vehicles: only staff/admin can insert/update/delete
create policy if not exists "staff_manage_vehicles"
  on public.vehicles for all
  to authenticated
  using (
    exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin'))
  );

-- leads: anyone (incl anon) can insert (for form submissions)
create policy if not exists "anon_insert_leads"
  on public.leads for insert
  to anon, authenticated
  with check (true);

-- leads: only staff/admin can read
create policy if not exists "staff_read_leads"
  on public.leads for select
  to authenticated
  using (
    exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin'))
    or email = auth.jwt()->>'email'
  );

-- bookings: anyone can insert
create policy if not exists "anon_insert_bookings"
  on public.bookings for insert
  to anon, authenticated
  with check (true);

-- bookings: staff/admin can read all, customers read own
create policy if not exists "staff_read_bookings"
  on public.bookings for select
  to authenticated
  using (
    exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin'))
    or email = auth.jwt()->>'email'
  );

-- bookings: staff/admin can update
create policy if not exists "staff_update_bookings"
  on public.bookings for update
  to authenticated
  using (exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin')));

-- sell_submissions: anyone can insert
create policy if not exists "anon_insert_sell_submissions"
  on public.sell_submissions for insert
  to anon, authenticated
  with check (true);

-- sell_submissions: only staff/admin read
create policy if not exists "staff_read_sell_submissions"
  on public.sell_submissions for select
  to authenticated
  using (exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin')));

-- reviews: anyone can read published
create policy if not exists "public_read_reviews"
  on public.reviews for select
  to anon, authenticated
  using (published = true);

-- notification_log: only staff/admin
create policy if not exists "staff_manage_notification_log"
  on public.notification_log for all
  to authenticated
  using (exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin')));

-- profiles: users can read/update their own
create policy if not exists "users_manage_own_profile"
  on public.profiles for all
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- blog_posts: anyone reads published
create policy if not exists "public_read_blog_posts"
  on public.blog_posts for select
  to anon, authenticated
  using (published = true);

-- blog_posts: staff/admin manage
create policy if not exists "staff_manage_blog_posts"
  on public.blog_posts for all
  to authenticated
  using (exists(select 1 from public.profiles where id = auth.uid() and role in ('staff','admin')));

-- saved_vehicles: users manage own
create policy if not exists "users_manage_saved_vehicles"
  on public.saved_vehicles for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
