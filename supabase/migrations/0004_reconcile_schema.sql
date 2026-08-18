-- Migration 0004: Schema Reconciliation & Strict Security Policies
-- Run in Supabase SQL Editor to align live database with app requirements.

-- 1. EXTEND EXISTING TABLES WITH MISSING COLUMNS
-- Profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- Vehicles
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS dealer_id uuid;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS variant text;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS price_nad numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS market_price_nad numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS mileage_km numeric;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS power_hp integer;
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS gearbox text DEFAULT 'Automatic';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS fuel_type text DEFAULT 'Petrol';
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS body_type text DEFAULT 'SUV';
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
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Leads
ALTER TABLE public.leads ALTER COLUMN name DROP NOT NULL;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source text DEFAULT 'sell_form';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS make text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS year integer;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS mileage_km numeric;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS photo_url text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assigned_staff_id uuid;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS type text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS lead_type text;

-- Reviews
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS youtube_video_id text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS thumbnail_url text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS duration_seconds integer DEFAULT 480;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS vehicle_ids text[];
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS body_content text;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status text DEFAULT 'published';
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS published_at timestamptz DEFAULT now();

-- Inspections
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS overall_score numeric DEFAULT 95;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS exterior_score numeric DEFAULT 96;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS interior_score numeric DEFAULT 94;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS mechanical_score numeric DEFAULT 95;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS paint_thickness_avg numeric DEFAULT 110;
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS diagnostic_codes text DEFAULT 'OBD-II Clean';
ALTER TABLE public.inspections ADD COLUMN IF NOT EXISTS status text DEFAULT 'completed';

-- 2. CREATE MISSING TABLES
-- Vehicle Images
CREATE TABLE IF NOT EXISTS public.vehicle_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id text REFERENCES public.vehicles(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  sort_order integer DEFAULT 0,
  alt_text text,
  created_at timestamptz DEFAULT now()
);

-- Dealers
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

-- Bids (Dealer Bids on Seller Leads)
CREATE TABLE IF NOT EXISTS public.bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  dealer_id uuid REFERENCES public.dealers(id) ON DELETE CASCADE,
  amount_nad numeric NOT NULL,
  message text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Bookings (Consultations & Inspections)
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

-- Blog Posts (CMS Articles)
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

-- Site Content (CMS Content Store)
CREATE TABLE IF NOT EXISTS public.site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL,
  updated_by uuid,
  updated_at timestamptz DEFAULT now()
);

-- Staff Users (Explicit Authorization)
CREATE TABLE IF NOT EXISTS public.staff_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text DEFAULT 'sales', -- owner, editor, sales
  created_at timestamptz DEFAULT now()
);

-- Sell Submissions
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

-- Saved Vehicles (per customer account)
CREATE TABLE IF NOT EXISTS public.saved_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, vehicle_id)
);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  read boolean DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

-- Media Items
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

-- 3. ENABLE RLS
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

-- 4. REUSABLE STAFF CHECK FUNCTION
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin')
  ) OR EXISTS (
    SELECT 1 FROM public.staff_users 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql;

-- 5. SECURE POLICIES
-- Drop existing lax or conflicting policies
DROP POLICY IF EXISTS "public_select_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_all_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_write_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_read_vehicles" ON public.vehicles;

DROP POLICY IF EXISTS "public_select_reviews" ON public.reviews;
DROP POLICY IF EXISTS "staff_all_reviews" ON public.reviews;
DROP POLICY IF EXISTS "public_write_reviews" ON public.reviews;
DROP POLICY IF EXISTS "public_read_reviews" ON public.reviews;

DROP POLICY IF EXISTS "public_select_dealers" ON public.dealers;
DROP POLICY IF EXISTS "staff_all_dealers" ON public.dealers;
DROP POLICY IF EXISTS "public_write_dealers" ON public.dealers;
DROP POLICY IF EXISTS "public_read_dealers" ON public.dealers;

DROP POLICY IF EXISTS "public_select_inspections" ON public.inspections;
DROP POLICY IF EXISTS "staff_all_inspections" ON public.inspections;
DROP POLICY IF EXISTS "public_write_inspections" ON public.inspections;
DROP POLICY IF EXISTS "public_read_inspections" ON public.inspections;

DROP POLICY IF EXISTS "public_insert_leads" ON public.leads;
DROP POLICY IF EXISTS "staff_all_leads" ON public.leads;
DROP POLICY IF EXISTS "public_write_leads" ON public.leads;
DROP POLICY IF EXISTS "public_read_leads" ON public.leads;

DROP POLICY IF EXISTS "public_insert_bookings" ON public.bookings;
DROP POLICY IF EXISTS "staff_all_bookings" ON public.bookings;
DROP POLICY IF EXISTS "public_write_bookings" ON public.bookings;
DROP POLICY IF EXISTS "public_read_bookings" ON public.bookings;

DROP POLICY IF EXISTS "staff_all_articles" ON public.blog_posts;
DROP POLICY IF EXISTS "public_select_blog" ON public.blog_posts;
DROP POLICY IF EXISTS "staff_all_blog_posts" ON public.blog_posts;

DROP POLICY IF EXISTS "public_read_sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "public_write_sell_submissions" ON public.sell_submissions;

-- Create secure policies matching staff_users verification checks
-- Vehicles
CREATE POLICY "public_read_vehicles" ON public.vehicles FOR SELECT USING (status = 'published');
CREATE POLICY "staff_all_vehicles" ON public.vehicles FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Reviews
CREATE POLICY "public_read_reviews" ON public.reviews FOR SELECT USING (status = 'published');
CREATE POLICY "staff_all_reviews" ON public.reviews FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Dealers
CREATE POLICY "public_read_dealers" ON public.dealers FOR SELECT USING (verified = true OR status = 'active');
CREATE POLICY "staff_all_dealers" ON public.dealers FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Inspections
CREATE POLICY "public_read_inspections" ON public.inspections FOR SELECT USING (true);
CREATE POLICY "staff_all_inspections" ON public.inspections FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Leads
CREATE POLICY "public_insert_leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_leads" ON public.leads FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Bookings
CREATE POLICY "public_insert_bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_bookings" ON public.bookings FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Blog Posts
CREATE POLICY "public_read_blog_posts" ON public.blog_posts FOR SELECT USING (published = true);
CREATE POLICY "staff_all_blog_posts" ON public.blog_posts FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Sell Submissions
CREATE POLICY "public_insert_sell_submissions" ON public.sell_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_all_sell_submissions" ON public.sell_submissions FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Vehicle Images
CREATE POLICY "public_read_vehicle_images" ON public.vehicle_images FOR SELECT USING (true);
CREATE POLICY "staff_all_vehicle_images" ON public.vehicle_images FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Bids
CREATE POLICY "staff_all_bids" ON public.bids FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Saved Vehicles (per user access)
CREATE POLICY "users_saved_vehicles" ON public.saved_vehicles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Notifications (per user access)
CREATE POLICY "users_notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Media Items
CREATE POLICY "public_read_media_items" ON public.media_items FOR SELECT USING (true);
CREATE POLICY "staff_all_media_items" ON public.media_items FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Profiles
CREATE POLICY "public_read_profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "users_update_own_profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "staff_all_profiles" ON public.profiles FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Site Content
CREATE POLICY "public_read_site_content" ON public.site_content FOR SELECT USING (true);
CREATE POLICY "staff_all_site_content" ON public.site_content FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Staff Users
CREATE POLICY "staff_read_staff_users" ON public.staff_users FOR SELECT USING (public.is_staff());
CREATE POLICY "staff_all_staff_users" ON public.staff_users FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());
