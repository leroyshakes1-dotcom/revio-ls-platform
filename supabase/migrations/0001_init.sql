-- SUPERSEDED: This migration has been consolidated and superseded by 0004_reconcile_schema.sql.
-- Do not run this file against active or fresh database environments.

-- Supabase migration: 0001_init.sql
-- Tables mirroring mock data

CREATE TABLE manufacturers (
  id text PRIMARY KEY,
  slug text NOT NULL,
  name text NOT NULL,
  country text,
  logo text,
  hero_image text,
  description text,
  reliability_score integer,
  common_issues jsonb,
  active_listings_count integer
);

CREATE TABLE vehicles (
  id text PRIMARY KEY,
  title text NOT NULL,
  price numeric,
  market_price numeric,
  mileage integer,
  year integer,
  condition_badge text,
  drivetrain text,
  body_type text,
  horsepower integer,
  service_history text,
  owners integer,
  inspection_score integer,
  images jsonb,
  manufacturer_id text REFERENCES manufacturers(id)
);

CREATE TABLE reviews (
  id text PRIMARY KEY,
  title text,
  subtitle text,
  author text,
  date date,
  category text,
  vehicle_id text REFERENCES vehicles(id),
  make text,
  model text,
  rating numeric,
  read_time text,
  cover_image text,
  summary text,
  zero_to_hundred text,
  top_speed text,
  power_output text,
  verdict text,
  pros jsonb,
  cons jsonb,
  sections jsonb,
  video_url text,
  trending boolean
);

CREATE TABLE inspections (
  id text PRIMARY KEY,
  vehicle_id text REFERENCES vehicles(id),
  inspector_name text,
  date date,
  notes text,
  score integer
);

CREATE TABLE leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  location text,
  category text,
  notes text,
  source text,
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  role text NOT NULL,
  name text,
  email text
);

-- Enable Row Level Security
ALTER TABLE manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Public SELECT policies
CREATE POLICY "public_select_manufacturers" ON manufacturers FOR SELECT USING (true);
CREATE POLICY "public_select_vehicles" ON vehicles FOR SELECT USING (true);
CREATE POLICY "public_select_reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "public_select_inspections" ON inspections FOR SELECT USING (true);

-- Leads: public INSERT only
CREATE POLICY "public_insert_leads" ON leads FOR INSERT WITH CHECK (true);

-- Profiles: users can read/update own profile
CREATE POLICY "profile_select" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profile_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Admin role policies (replace 'admin' with actual role check later)
-- Example: allow admin to INSERT/UPDATE/DELETE on vehicles, reviews, inspections
CREATE POLICY "admin_vehicles" ON vehicles FOR ALL USING (auth.role() = 'admin');
CREATE POLICY "admin_reviews" ON reviews FOR ALL USING (auth.role() = 'admin');
CREATE POLICY "admin_inspections" ON inspections FOR ALL USING (auth.role() = 'admin');

-- Enable RLS
ALTER TABLE manufacturers FORCE ROW LEVEL SECURITY;
ALTER TABLE vehicles FORCE ROW LEVEL SECURITY;
ALTER TABLE reviews FORCE ROW LEVEL SECURITY;
ALTER TABLE inspections FORCE ROW LEVEL SECURITY;
ALTER TABLE leads FORCE ROW LEVEL SECURITY;
ALTER TABLE profiles FORCE ROW LEVEL SECURITY;
