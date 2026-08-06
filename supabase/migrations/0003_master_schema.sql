-- Migration 0003: Enterprise Master Schema Alignment
-- Run in Supabase SQL Editor

-- 1. VEHICLES TABLE
CREATE TABLE IF NOT EXISTS vehicles (
  id text PRIMARY KEY DEFAULT ('veh-' || extract(epoch from now())::text),
  dealer_id uuid,
  title text NOT NULL,
  make text NOT NULL,
  model text NOT NULL,
  variant text,
  year integer NOT NULL,
  price_nad numeric NOT NULL,
  market_price_nad numeric,
  mileage_km numeric NOT NULL,
  power_hp integer,
  gearbox text DEFAULT 'Automatic',
  fuel_type text DEFAULT 'Petrol',
  body_type text DEFAULT 'SUV',
  color text DEFAULT 'Black',
  vin text,
  condition_tier text DEFAULT 'Gold', -- platinum, gold, silver
  deal_score numeric DEFAULT 9.0,
  location_city text DEFAULT 'Windhoek',
  dealership text DEFAULT 'Revio Motors Windhoek',
  description text,
  hero_image text,
  seller_type text DEFAULT 'Certified Dealer',
  featured boolean DEFAULT false,
  status text DEFAULT 'published', -- draft, published, sold, archived
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. VEHICLE IMAGES TABLE
CREATE TABLE IF NOT EXISTS vehicle_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id text REFERENCES vehicles(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  sort_order integer DEFAULT 0,
  alt_text text,
  created_at timestamptz DEFAULT now()
);

-- 3. DEALERS TABLE
CREATE TABLE IF NOT EXISTS dealers (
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
  created_at timestamptz DEFAULT now()
);

-- 4. LEADS TABLE (Sell/Valuation/Contact)
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text DEFAULT 'sell_form', -- sell_form, contact_form, listing_inquiry
  make text,
  model text,
  year integer,
  mileage_km numeric,
  photo_url text,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  status text DEFAULT 'new', -- new, contacted, closed
  assigned_staff_id uuid,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 5. BIDS TABLE (Dealer Bids on Seller Leads)
CREATE TABLE IF NOT EXISTS bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE,
  dealer_id uuid REFERENCES dealers(id) ON DELETE CASCADE,
  amount_nad numeric NOT NULL,
  message text,
  status text DEFAULT 'pending', -- pending, accepted, rejected
  created_at timestamptz DEFAULT now()
);

-- 6. BOOKINGS TABLE (Consultations & Inspections)
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL, -- consultation, inspection, test_drive
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  preferred_date date,
  preferred_location text DEFAULT 'Windhoek',
  vehicle_id text,
  status text DEFAULT 'pending', -- pending, confirmed, completed, cancelled
  assigned_staff_id uuid,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 7. REVIEWS TABLE (L.S Performance)
CREATE TABLE IF NOT EXISTS reviews (
  id text PRIMARY KEY DEFAULT ('rev-' || extract(epoch from now())::text),
  title text NOT NULL,
  subtitle text,
  youtube_url text,
  youtube_video_id text,
  thumbnail_url text,
  duration_seconds integer DEFAULT 480,
  rating numeric DEFAULT 9.0,
  category text DEFAULT 'Supercars',
  vehicle_ids text[],
  author text DEFAULT 'Liam Steenkamp',
  body_content text,
  status text DEFAULT 'published',
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- 8. ARTICLES TABLE (Advice Hub)
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  summary text,
  body_content text NOT NULL,
  category text DEFAULT 'Buying Advice',
  cover_image text,
  status text DEFAULT 'published',
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- 9. SITE CONTENT TABLE (Key-Value Key Blocks)
CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL,
  updated_by uuid,
  updated_at timestamptz DEFAULT now()
);

-- 10. STAFF USERS TABLE
CREATE TABLE IF NOT EXISTS staff_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text DEFAULT 'sales', -- owner, editor, sales
  created_at timestamptz DEFAULT now()
);

-- ROW LEVEL SECURITY POLICIES
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE dealers ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_users ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Published Content
CREATE POLICY "public_select_vehicles" ON vehicles FOR SELECT USING (status = 'published');
CREATE POLICY "public_select_vehicle_images" ON vehicle_images FOR SELECT USING (true);
CREATE POLICY "public_select_dealers" ON dealers FOR SELECT USING (verified = true);
CREATE POLICY "public_select_reviews" ON reviews FOR SELECT USING (status = 'published');
CREATE POLICY "public_select_articles" ON articles FOR SELECT USING (status = 'published');
CREATE POLICY "public_select_site_content" ON site_content FOR SELECT USING (true);

-- Public Insert Policies for Leads & Bookings
CREATE POLICY "public_insert_leads" ON leads FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert_bookings" ON bookings FOR INSERT WITH CHECK (true);

-- Staff Full Access Policies
CREATE POLICY "staff_all_vehicles" ON vehicles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "staff_all_leads" ON leads FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "staff_all_bookings" ON bookings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "staff_all_reviews" ON reviews FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "staff_all_articles" ON articles FOR ALL USING (auth.role() = 'authenticated');
