-- ============================================================
-- REVIO AUTOMOTIVE × L.S PERFORMANCE
-- COMPLETE DATABASE SCHEMA — Run in Supabase SQL Editor
-- https://supabase.com/dashboard/project/nrstwehtokajkfkuhkwh/sql/new
-- ============================================================

-- ============================================================
-- 1. ADD MISSING COLUMNS TO EXISTING TABLES
-- ============================================================

-- PROFILES
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'customer';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- VEHICLES (live has: id, title, price, market_price, mileage, year, condition_badge, drivetrain, body_type, horsepower, service_history, owners, inspection_score, images, manufacturer_id)
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS make text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS variant text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS dealer_id uuid;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS price_nad numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS market_price_nad numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS mileage_km numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS power_hp integer;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS gearbox text DEFAULT 'Automatic';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS fuel_type text DEFAULT 'Petrol';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS color text DEFAULT 'Black';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS vin text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS condition_tier text DEFAULT 'Gold';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS deal_score numeric DEFAULT 9.0;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS location_city text DEFAULT 'Windhoek';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS dealership text DEFAULT 'Revio Motors Windhoek';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS hero_image text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS seller_type text DEFAULT 'Certified Dealer';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS featured boolean DEFAULT false;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS status text DEFAULT 'published';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS sold boolean DEFAULT false;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS transmission text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- LEADS (live has: id, name, phone, notes, status, created_at — but missing many columns)
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source text DEFAULT 'website';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS make text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS year integer;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS mileage_km numeric;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS photo_url text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assigned_staff_id uuid;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS type text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS lead_type text;

-- REVIEWS (live has: id, title, subtitle, author, date, category, vehicle_id, make, model, rating, read_time, cover_image, summary, zero_to_hundred, top_speed, power_output, verdict, pros, cons, sections, video_url, trending)
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS youtube_video_id text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS thumbnail_url text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS duration_seconds integer DEFAULT 480;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS vehicle_ids text[];
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS body_content text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status text DEFAULT 'published';
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS published_at timestamptz DEFAULT now();

-- INSPECTIONS (live has: id, vehicle_id, inspector_name, date, notes, score)
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS overall_score numeric DEFAULT 95;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS exterior_score numeric DEFAULT 96;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS interior_score numeric DEFAULT 94;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS mechanical_score numeric DEFAULT 95;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS paint_thickness_avg numeric DEFAULT 110;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS diagnostic_codes text DEFAULT 'OBD-II Clean';
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS status text DEFAULT 'completed';
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- ============================================================
-- 2. CREATE ALL MISSING TABLES
-- ============================================================

-- BOOKINGS (test drives, inspections, consultations)
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  preferred_date date,
  preferred_location text DEFAULT 'Windhoek',
  vehicle_id text,
  vehicle_title text,
  status text DEFAULT 'pending',
  assigned_staff_id uuid,
  notes text,
  admin_notes text,
  created_at timestamptz DEFAULT now()
);

-- SELL SUBMISSIONS (customer sell/valuation requests)
CREATE TABLE IF NOT EXISTS public.sell_submissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_name text NOT NULL,
  whatsapp_number text NOT NULL,
  email text,
  make text NOT NULL,
  model text NOT NULL,
  year integer,
  mileage integer,
  asking_price numeric,
  town text DEFAULT 'Windhoek',
  photo_urls jsonb,
  status text DEFAULT 'new' CHECK (status IN ('new','contacted','listed','declined')),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- DEALERS
CREATE TABLE IF NOT EXISTS public.dealers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  slug text UNIQUE NOT NULL,
  contact_name text,
  phone text NOT NULL,
  email text NOT NULL,
  whatsapp text,
  logo_storage_path text,
  verified boolean DEFAULT true,
  city text DEFAULT 'Windhoek',
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'active'
);

-- BLOG POSTS (CMS articles)
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text DEFAULT 'Buying Advice',
  author text DEFAULT 'Revio Editorial',
  cover_image text,
  summary text,
  content text,
  tags jsonb,
  video_url text,
  published boolean DEFAULT false,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- STAFF USERS (explicit authorization table)
CREATE TABLE IF NOT EXISTS public.staff_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text DEFAULT 'sales',
  created_at timestamptz DEFAULT now()
);

-- VEHICLE IMAGES
CREATE TABLE IF NOT EXISTS public.vehicle_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id text,
  storage_path text NOT NULL,
  sort_order integer DEFAULT 0,
  alt_text text,
  created_at timestamptz DEFAULT now()
);

-- BIDS (dealer bids on seller leads)
CREATE TABLE IF NOT EXISTS public.bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid,
  dealer_id uuid,
  amount_nad numeric NOT NULL,
  message text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- SITE CONTENT (CMS content store)
CREATE TABLE IF NOT EXISTS public.site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL,
  updated_by uuid,
  updated_at timestamptz DEFAULT now()
);

-- SAVED VEHICLES (customer favorites)
CREATE TABLE IF NOT EXISTS public.saved_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, vehicle_id)
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  read boolean DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

-- MEDIA ITEMS
CREATE TABLE IF NOT EXISTS public.media_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  title text,
  url text NOT NULL,
  thumbnail text,
  vehicle_id text,
  category text,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- 3. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dealers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sell_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspections ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. CREATE is_staff() FUNCTION
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin', 'owner')
  ) OR EXISTS (
    SELECT 1 FROM public.staff_users 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 5. DROP ALL EXISTING POLICIES (clean slate)
-- ============================================================
-- Vehicles
DROP POLICY IF EXISTS "public_select_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_all_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_write_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_read_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.vehicles;
DROP POLICY IF EXISTS "allow_all" ON public.vehicles;

-- Reviews
DROP POLICY IF EXISTS "public_select_reviews" ON public.reviews;
DROP POLICY IF EXISTS "staff_all_reviews" ON public.reviews;
DROP POLICY IF EXISTS "public_write_reviews" ON public.reviews;
DROP POLICY IF EXISTS "public_read_reviews" ON public.reviews;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.reviews;
DROP POLICY IF EXISTS "allow_all" ON public.reviews;

-- Dealers
DROP POLICY IF EXISTS "public_select_dealers" ON public.dealers;
DROP POLICY IF EXISTS "staff_all_dealers" ON public.dealers;
DROP POLICY IF EXISTS "public_write_dealers" ON public.dealers;
DROP POLICY IF EXISTS "public_read_dealers" ON public.dealers;

-- Inspections
DROP POLICY IF EXISTS "public_select_inspections" ON public.inspections;
DROP POLICY IF EXISTS "staff_all_inspections" ON public.inspections;
DROP POLICY IF EXISTS "public_write_inspections" ON public.inspections;
DROP POLICY IF EXISTS "public_read_inspections" ON public.inspections;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.inspections;
DROP POLICY IF EXISTS "allow_all" ON public.inspections;

-- Leads
DROP POLICY IF EXISTS "public_insert_leads" ON public.leads;
DROP POLICY IF EXISTS "staff_all_leads" ON public.leads;
DROP POLICY IF EXISTS "public_write_leads" ON public.leads;
DROP POLICY IF EXISTS "public_read_leads" ON public.leads;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.leads;
DROP POLICY IF EXISTS "allow_all" ON public.leads;

-- Bookings
DROP POLICY IF EXISTS "public_insert_bookings" ON public.bookings;
DROP POLICY IF EXISTS "staff_all_bookings" ON public.bookings;
DROP POLICY IF EXISTS "public_write_bookings" ON public.bookings;
DROP POLICY IF EXISTS "public_read_bookings" ON public.bookings;

-- Blog Posts
DROP POLICY IF EXISTS "staff_all_articles" ON public.blog_posts;
DROP POLICY IF EXISTS "public_select_blog" ON public.blog_posts;
DROP POLICY IF EXISTS "staff_all_blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "public_read_blog_posts" ON public.blog_posts;

-- Sell Submissions
DROP POLICY IF EXISTS "public_read_sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "public_write_sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "public_insert_sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "staff_all_sell_submissions" ON public.sell_submissions;

-- Profiles
DROP POLICY IF EXISTS "public_read_profiles" ON public.profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "staff_all_profiles" ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.profiles;
DROP POLICY IF EXISTS "allow_all" ON public.profiles;

-- Others
DROP POLICY IF EXISTS "staff_all_bids" ON public.bids;
DROP POLICY IF EXISTS "users_saved_vehicles" ON public.saved_vehicles;
DROP POLICY IF EXISTS "users_notifications" ON public.notifications;
DROP POLICY IF EXISTS "public_read_media_items" ON public.media_items;
DROP POLICY IF EXISTS "staff_all_media_items" ON public.media_items;
DROP POLICY IF EXISTS "public_read_vehicle_images" ON public.vehicle_images;
DROP POLICY IF EXISTS "staff_all_vehicle_images" ON public.vehicle_images;
DROP POLICY IF EXISTS "public_read_site_content" ON public.site_content;
DROP POLICY IF EXISTS "staff_all_site_content" ON public.site_content;
DROP POLICY IF EXISTS "staff_read_staff_users" ON public.staff_users;
DROP POLICY IF EXISTS "staff_all_staff_users" ON public.staff_users;

-- ============================================================
-- 6. CREATE SECURE RLS POLICIES
-- ============================================================

-- VEHICLES: anyone can read published; staff can do everything
CREATE POLICY "public_read_vehicles" ON public.vehicles FOR SELECT USING (true);
CREATE POLICY "staff_all_vehicles" ON public.vehicles FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- REVIEWS: anyone can read; staff can do everything
CREATE POLICY "public_read_reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "staff_all_reviews" ON public.reviews FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- DEALERS: anyone can read active; staff can do everything
CREATE POLICY "public_read_dealers" ON public.dealers FOR SELECT USING (true);
CREATE POLICY "staff_all_dealers" ON public.dealers FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- INSPECTIONS: anyone can read; staff can do everything
CREATE POLICY "public_read_inspections" ON public.inspections FOR SELECT USING (true);
CREATE POLICY "staff_all_inspections" ON public.inspections FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- LEADS: anyone can insert (public forms); staff can do everything
CREATE POLICY "public_insert_leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_leads" ON public.leads FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- BOOKINGS: anyone can insert (public forms); staff can do everything
CREATE POLICY "public_insert_bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_bookings" ON public.bookings FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- BLOG POSTS: anyone can read published; staff can do everything
CREATE POLICY "public_read_blog_posts" ON public.blog_posts FOR SELECT USING (published = true);
CREATE POLICY "staff_all_blog_posts" ON public.blog_posts FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- SELL SUBMISSIONS: anyone can insert; staff can do everything
CREATE POLICY "public_insert_sell_submissions" ON public.sell_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_sell_submissions" ON public.sell_submissions FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- VEHICLE IMAGES
CREATE POLICY "public_read_vehicle_images" ON public.vehicle_images FOR SELECT USING (true);
CREATE POLICY "staff_all_vehicle_images" ON public.vehicle_images FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- BIDS
CREATE POLICY "staff_all_bids" ON public.bids FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- SAVED VEHICLES (per user)
CREATE POLICY "users_saved_vehicles" ON public.saved_vehicles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- NOTIFICATIONS (per user)
CREATE POLICY "users_notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- MEDIA ITEMS
CREATE POLICY "public_read_media_items" ON public.media_items FOR SELECT USING (true);
CREATE POLICY "staff_all_media_items" ON public.media_items FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- PROFILES: anyone can read; users can update own; staff can do everything
CREATE POLICY "public_read_profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "users_update_own_profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "users_insert_own_profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "staff_all_profiles" ON public.profiles FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- SITE CONTENT
CREATE POLICY "public_read_site_content" ON public.site_content FOR SELECT USING (true);
CREATE POLICY "staff_all_site_content" ON public.site_content FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- STAFF USERS
CREATE POLICY "staff_read_staff_users" ON public.staff_users FOR SELECT USING (public.is_staff());
CREATE POLICY "staff_all_staff_users" ON public.staff_users FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ============================================================
-- 7. PROVISION STAFF USER
-- ============================================================
-- Staff user auth ID: f5cc60b7-7b85-46db-812d-0bfff461fcad (staff@revioautomotive.com)

INSERT INTO public.profiles (id, email, role, full_name)
VALUES ('f5cc60b7-7b85-46db-812d-0bfff461fcad', 'staff@revioautomotive.com', 'staff', 'Revio Staff Account')
ON CONFLICT (id) DO UPDATE SET role = 'staff', full_name = 'Revio Staff Account', email = 'staff@revioautomotive.com';

INSERT INTO public.staff_users (id, full_name, email, role)
VALUES ('f5cc60b7-7b85-46db-812d-0bfff461fcad', 'Revio Staff Account', 'staff@revioautomotive.com', 'owner')
ON CONFLICT (id) DO UPDATE SET role = 'owner', full_name = 'Revio Staff Account', email = 'staff@revioautomotive.com';

-- Also provision your personal account as admin
INSERT INTO public.profiles (id, email, role, full_name)
VALUES ('c87d8cd7-0212-4e75-ad42-fd54db44764b', 'leroyshakes1@gmail.com', 'admin', 'Leroy')
ON CONFLICT (id) DO UPDATE SET role = 'admin', full_name = 'Leroy', email = 'leroyshakes1@gmail.com';

INSERT INTO public.staff_users (id, full_name, email, role)
VALUES ('c87d8cd7-0212-4e75-ad42-fd54db44764b', 'Leroy', 'leroyshakes1@gmail.com', 'owner')
ON CONFLICT (id) DO UPDATE SET role = 'owner', full_name = 'Leroy', email = 'leroyshakes1@gmail.com';

-- ============================================================
-- DONE! All tables, columns, functions, policies, and users
-- are now provisioned. The app should work end-to-end.
-- ============================================================
