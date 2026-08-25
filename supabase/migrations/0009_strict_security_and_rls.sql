-- Migration 0009: Strict Security Hardening & RLS Lockdown
-- Revokes open anonymous read/write policies on private customer tables (leads, bookings, sell_submissions, profiles)
-- Locks down public catalog write permissions to authenticated staff only.

-- 1. DROP INSECURE POLICIES IF THEY EXIST
drop policy if exists "public_read_leads" on public.leads;
drop policy if exists "public_read_bookings" on public.bookings;
drop policy if exists "public_read_sell_submissions" on public.sell_submissions;
drop policy if exists "public_read_profiles" on public.profiles;

drop policy if exists "public_write_vehicles" on public.vehicles;
drop policy if exists "public_write_reviews" on public.reviews;
drop policy if exists "public_write_dealers" on public.dealers;
drop policy if exists "public_write_inspections" on public.inspections;
drop policy if exists "public_write_leads" on public.leads;
drop policy if exists "public_write_bookings" on public.bookings;
drop policy if exists "public_write_sell_submissions" on public.sell_submissions;

-- 2. ENABLE ROW LEVEL SECURITY ACROSS ALL PUBLIC TABLES
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.reviews enable row level security;
alter table public.dealers enable row level security;
alter table public.inspections enable row level security;
alter table public.leads enable row level security;
alter table public.bookings enable row level security;
alter table public.sell_submissions enable row level security;
alter table public.saved_vehicles enable row level security;

-- 3. PUBLIC CATALOG READ ACCESS (Safe public data)
drop policy if exists "public_read_vehicles" on public.vehicles;
create policy "public_read_vehicles" on public.vehicles
  for select to anon, authenticated
  using (status = 'published' or status is null or status = 'sold');

drop policy if exists "public_read_reviews" on public.reviews;
create policy "public_read_reviews" on public.reviews
  for select to anon, authenticated
  using (published = true or status = 'published' or status is null);

drop policy if exists "public_read_dealers" on public.dealers;
create policy "public_read_dealers" on public.dealers
  for select to anon, authenticated
  using (status = 'active' or status is null);

drop policy if exists "public_read_inspections" on public.inspections;
create policy "public_read_inspections" on public.inspections
  for select to anon, authenticated
  using (true);

-- 4. ANONYMOUS CUSTOMER LEAD & FORM SUBMISSION INSERTS
drop policy if exists "anon_insert_leads" on public.leads;
create policy "anon_insert_leads" on public.leads
  for insert to anon, authenticated
  with check (true);

drop policy if exists "anon_insert_bookings" on public.bookings;
create policy "anon_insert_bookings" on public.bookings
  for insert to anon, authenticated
  with check (true);

drop policy if exists "anon_insert_sell_submissions" on public.sell_submissions;
create policy "anon_insert_sell_submissions" on public.sell_submissions
  for insert to anon, authenticated
  with check (true);

-- 5. AUTHENTICATED CUSTOMER SAVED VEHICLES & PROFILE ACCESS
drop policy if exists "users_read_own_profile" on public.profiles;
create policy "users_read_own_profile" on public.profiles
  for select to authenticated
  using (id = auth.uid() or (auth.jwt() ->> 'role') in ('staff', 'admin', 'service_role'));

drop policy if exists "users_update_own_profile" on public.profiles;
create policy "users_update_own_profile" on public.profiles
  for update to authenticated
  using (id = auth.uid() or (auth.jwt() ->> 'role') in ('staff', 'admin', 'service_role'))
  with check (id = auth.uid() or (auth.jwt() ->> 'role') in ('staff', 'admin', 'service_role'));

drop policy if exists "users_insert_own_profile" on public.profiles;
create policy "users_insert_own_profile" on public.profiles
  for insert to authenticated
  with check (id = auth.uid() or (auth.jwt() ->> 'role') in ('staff', 'admin', 'service_role'));

drop policy if exists "users_read_own_saved" on public.saved_vehicles;
create policy "users_read_own_saved" on public.saved_vehicles
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "users_insert_own_saved" on public.saved_vehicles;
create policy "users_insert_own_saved" on public.saved_vehicles
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "users_delete_own_saved" on public.saved_vehicles;
create policy "users_delete_own_saved" on public.saved_vehicles
  for delete to authenticated
  using (user_id = auth.uid());

-- 6. STAFF / ADMIN FULL ACCESS POLICIES
-- Staff and service role can read and manage all leads, bookings, sell submissions, and inventory
drop policy if exists "staff_manage_leads" on public.leads;
create policy "staff_manage_leads" on public.leads
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_bookings" on public.bookings;
create policy "staff_manage_bookings" on public.bookings
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_sell_submissions" on public.sell_submissions;
create policy "staff_manage_sell_submissions" on public.sell_submissions
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_vehicles" on public.vehicles;
create policy "staff_manage_vehicles" on public.vehicles
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_reviews" on public.reviews;
create policy "staff_manage_reviews" on public.reviews
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_dealers" on public.dealers;
create policy "staff_manage_dealers" on public.dealers
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));

drop policy if exists "staff_manage_inspections" on public.inspections;
create policy "staff_manage_inspections" on public.inspections
  for all to authenticated
  using (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'))
  with check (auth.jwt() ->> 'role' in ('staff', 'admin', 'service_role') or auth.email() in ('staff@revioautomotive.com', 'admin@revioautomotive.com'));
