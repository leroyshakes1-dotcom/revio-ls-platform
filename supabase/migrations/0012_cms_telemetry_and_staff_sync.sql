-- 0012_cms_telemetry_and_staff_sync.sql
-- Adds engine telemetry columns to vehicles, seeds all staff accounts

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. ADD MISSING TELEMETRY COLUMNS TO vehicles
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS torque_nm     numeric,
  ADD COLUMN IF NOT EXISTS engine        text,
  ADD COLUMN IF NOT EXISTS fuel_consumption text,
  ADD COLUMN IF NOT EXISTS color         text,
  ADD COLUMN IF NOT EXISTS vin           text,
  ADD COLUMN IF NOT EXISTS service_history text,
  ADD COLUMN IF NOT EXISTS owners        integer;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. BACKFILL REAL SPECS FOR EXISTING VEHICLES
-- ─────────────────────────────────────────────────────────────────────────────
UPDATE public.vehicles SET
  engine = '3.0L V6 EcoBoost Twin-Turbo',
  torque_nm = 583,
  fuel_consumption = '10.5 L/100km'
WHERE id = 'ford-ranger-raptor-3.0-v6';

UPDATE public.vehicles SET
  engine = '1.5L 3-Cylinder TwinPower Turbo',
  torque_nm = 230,
  fuel_consumption = '5.9 L/100km'
WHERE id = 'ls-bmw-x1-2026';

-- Backfill engine defaults for any remaining rows that lack them
UPDATE public.vehicles SET
  engine = CASE
    WHEN fuel_type = 'Diesel' THEN '2.8L GD-6 Turbo Diesel'
    WHEN fuel_type = 'Petrol' THEN '2.0L Turbocharged Petrol'
    ELSE '2.0L Turbo'
  END,
  torque_nm = COALESCE(torque_nm, CASE
    WHEN fuel_type = 'Diesel' THEN 500
    ELSE 350
  END),
  fuel_consumption = COALESCE(fuel_consumption, CASE
    WHEN fuel_type = 'Diesel' THEN '7.8 L/100km'
    ELSE '8.5 L/100km'
  END)
WHERE engine IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. ENSURE ALL STAFF ACCOUNTS EXIST IN profiles & staff_users
-- ─────────────────────────────────────────────────────────────────────────────

-- Seed profiles for every user in auth.users that doesn't have one yet
INSERT INTO public.profiles (id, role, full_name, email, created_at)
SELECT
  u.id,
  'owner',
  COALESCE(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  u.email,
  NOW()
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
)
ON CONFLICT (id) DO UPDATE SET role = 'owner';

-- Ensure existing staff profile has owner role
UPDATE public.profiles SET role = 'owner'
WHERE email IN (
  'staff@revioautomotive.com',
  'leroyshakes1@gmail.com',
  'jppatrickboss@gmail.com',
  'admin@gmail.com'
);

-- Seed staff_users for all auth users if missing
INSERT INTO public.staff_users (id, full_name, email, role, created_at)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  u.email,
  'owner',
  NOW()
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.staff_users s WHERE s.id = u.id
)
ON CONFLICT (id) DO UPDATE SET role = 'owner';

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. FIX ANON READ-ONLY POLICIES (ensure anon cannot write vehicles)
-- ─────────────────────────────────────────────────────────────────────────────

-- Drop any over-permissive UPDATE/DELETE policies that allow anon writes
DROP POLICY IF EXISTS "public_update_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "anon_update_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_delete_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "anon_delete_vehicles" ON public.vehicles;

-- Ensure vehicles: only is_staff() can insert/update/delete
DROP POLICY IF EXISTS "staff_insert_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_update_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_delete_vehicles" ON public.vehicles;

CREATE POLICY "staff_insert_vehicles" ON public.vehicles
  FOR INSERT TO authenticated WITH CHECK (public.is_staff());

CREATE POLICY "staff_update_vehicles" ON public.vehicles
  FOR UPDATE TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "staff_delete_vehicles" ON public.vehicles
  FOR DELETE TO authenticated USING (public.is_staff());

-- Anon can only read published vehicles
DROP POLICY IF EXISTS "public_read_vehicles" ON public.vehicles;
CREATE POLICY "public_read_vehicles" ON public.vehicles
  FOR SELECT USING (status IN ('published', 'sold') OR public.is_staff());

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. ENSURE LEADS / BOOKINGS / SELL_SUBMISSIONS ALLOW STAFF READ + WRITE
-- ─────────────────────────────────────────────────────────────────────────────

-- leads
DROP POLICY IF EXISTS "staff_all_leads" ON public.leads;
CREATE POLICY "staff_all_leads" ON public.leads
  FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Allow anon insert for /api/notify (customer lead capture)
DROP POLICY IF EXISTS "anon_insert_leads" ON public.leads;
CREATE POLICY "anon_insert_leads" ON public.leads
  FOR INSERT TO anon WITH CHECK (true);

-- bookings
DROP POLICY IF EXISTS "staff_all_bookings" ON public.bookings;
CREATE POLICY "staff_all_bookings" ON public.bookings
  FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Allow anon insert for /api/notify-booking
DROP POLICY IF EXISTS "anon_insert_bookings" ON public.bookings;
CREATE POLICY "anon_insert_bookings" ON public.bookings
  FOR INSERT TO anon WITH CHECK (true);

-- sell_submissions
DROP POLICY IF EXISTS "staff_all_sell_submissions" ON public.sell_submissions;
CREATE POLICY "staff_all_sell_submissions" ON public.sell_submissions
  FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Allow anon insert for /api/sell
DROP POLICY IF EXISTS "anon_insert_sell_submissions" ON public.sell_submissions;
CREATE POLICY "anon_insert_sell_submissions" ON public.sell_submissions
  FOR INSERT TO anon WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. blog_posts — staff full access
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "staff_all_blog_posts" ON public.blog_posts;
CREATE POLICY "staff_all_blog_posts" ON public.blog_posts
  FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "public_read_blog_posts" ON public.blog_posts;
CREATE POLICY "public_read_blog_posts" ON public.blog_posts
  FOR SELECT USING (published = true OR public.is_staff());
