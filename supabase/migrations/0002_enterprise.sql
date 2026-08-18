-- SUPERSEDED: This migration has been consolidated and superseded by 0004_reconcile_schema.sql.
-- Do not run this file against active or fresh database environments.

-- Migration 0002: Enterprise schema expansion
-- Run in Supabase SQL Editor

-- Add missing email to leads table
ALTER TABLE leads ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS lead_type text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS vehicle_id text;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_to text;

-- Add dealership and extra vehicle fields
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS dealership text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS color text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS vin text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS fuel_type text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS transmission text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS accident_history boolean DEFAULT false;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS negotiable boolean DEFAULT false;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS seller_type text DEFAULT 'Certified Dealer';
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS make text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS featured boolean DEFAULT false;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS sold boolean DEFAULT false;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS deal_score integer;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS listing_type text DEFAULT 'used';
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS hero_image text;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- CMS key-value store for editable content
CREATE TABLE IF NOT EXISTS cms_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb,
  updated_at timestamptz DEFAULT now()
);

-- Bookings table (separate from leads, structured)
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL, -- 'inspection', 'test_drive', 'consultation', 'finance', 'import'
  name text NOT NULL,
  email text,
  phone text NOT NULL,
  vehicle_id text,
  vehicle_title text,
  preferred_date date,
  location text,
  notes text,
  status text DEFAULT 'pending', -- pending, confirmed, completed, cancelled
  assigned_to text,
  admin_notes text,
  created_at timestamptz DEFAULT now()
);

-- Saved vehicles per user
CREATE TABLE IF NOT EXISTS saved_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, vehicle_id)
);

-- In-app notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  read boolean DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

-- Blog posts / articles
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text,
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

-- Media library (YouTube links, images, social)
CREATE TABLE IF NOT EXISTS media_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL, -- 'youtube', 'instagram', 'tiktok', 'facebook', 'image', 'gallery'
  title text,
  url text NOT NULL,
  thumbnail text,
  vehicle_id text,
  category text,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- RLS for new tables
ALTER TABLE cms_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;

-- Public reads
CREATE POLICY "public_select_cms" ON cms_content FOR SELECT USING (true);
CREATE POLICY "public_select_blog" ON blog_posts FOR SELECT USING (published = true);
CREATE POLICY "public_select_media" ON media_items FOR SELECT USING (true);
CREATE POLICY "public_insert_bookings" ON bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "users_saved_vehicles" ON saved_vehicles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "users_notifications" ON notifications FOR ALL USING (auth.uid() = user_id);

-- Admin full access (using service role via backend)
-- Admins bypass RLS when using service_role key in seed/admin routes
