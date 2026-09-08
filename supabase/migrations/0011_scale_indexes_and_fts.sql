-- Migration 0011: Scale Indexes + Full-Text Search + Policy Cleanup
-- Phase 2 of launch execution

-- ============================================================
-- 1. PERFORMANCE INDEXES
-- ============================================================

-- Vehicles: primary query patterns
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON public.vehicles (status);
CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON public.vehicles (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_vehicles_make ON public.vehicles (make);
CREATE INDEX IF NOT EXISTS idx_vehicles_model ON public.vehicles (model);
CREATE INDEX IF NOT EXISTS idx_vehicles_price_nad ON public.vehicles (price_nad);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON public.vehicles (year DESC);
CREATE INDEX IF NOT EXISTS idx_vehicles_created_at ON public.vehicles (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vehicles_dealer_id ON public.vehicles (dealer_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_manufacturer_id ON public.vehicles (manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_body_type ON public.vehicles (body_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel_type ON public.vehicles (fuel_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_location_city ON public.vehicles (location_city);

-- Composite index for marketplace filter queries
CREATE INDEX IF NOT EXISTS idx_vehicles_marketplace ON public.vehicles (status, make, price_nad, year);

-- Foreign key indexes
CREATE INDEX IF NOT EXISTS idx_vehicle_images_vehicle_id ON public.vehicle_images (vehicle_id);
CREATE INDEX IF NOT EXISTS idx_saved_vehicles_user_id ON public.saved_vehicles (user_id);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_staff ON public.leads (assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bids_lead_id ON public.bids (lead_id);
CREATE INDEX IF NOT EXISTS idx_bids_dealer_id ON public.bids (dealer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sell_submissions_status ON public.sell_submissions (status);
CREATE INDEX IF NOT EXISTS idx_sell_submissions_created_at ON public.sell_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON public.reviews (status);
CREATE INDEX IF NOT EXISTS idx_inspections_vehicle_id ON public.inspections (vehicle_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON public.blog_posts (published) WHERE published = true;

-- ============================================================
-- 2. FULL-TEXT SEARCH on vehicles
-- ============================================================

-- Add tsvector column
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Populate existing rows
UPDATE public.vehicles SET search_vector = 
  to_tsvector('english', 
    coalesce(title, '') || ' ' || 
    coalesce(make, '') || ' ' || 
    coalesce(model, '') || ' ' || 
    coalesce(body_type, '') || ' ' || 
    coalesce(fuel_type, '') || ' ' || 
    coalesce(location_city, '') || ' ' ||
    coalesce(dealership, '') || ' ' ||
    coalesce(description, '')
  );

-- GIN index for fast full-text search
CREATE INDEX IF NOT EXISTS idx_vehicles_search ON public.vehicles USING gin(search_vector);

-- Auto-update trigger
CREATE OR REPLACE FUNCTION public.vehicles_search_vector_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$$
BEGIN
  NEW.search_vector := to_tsvector('english', 
    coalesce(NEW.title, '') || ' ' || 
    coalesce(NEW.make, '') || ' ' || 
    coalesce(NEW.model, '') || ' ' || 
    coalesce(NEW.body_type, '') || ' ' || 
    coalesce(NEW.fuel_type, '') || ' ' || 
    coalesce(NEW.location_city, '') || ' ' ||
    coalesce(NEW.dealership, '') || ' ' ||
    coalesce(NEW.description, '')
  );
  RETURN NEW;
END;
$$$;

DROP TRIGGER IF EXISTS trg_vehicles_search_vector ON public.vehicles;
CREATE TRIGGER trg_vehicles_search_vector
  BEFORE INSERT OR UPDATE ON public.vehicles
  FOR EACH ROW
  EXECUTE FUNCTION public.vehicles_search_vector_update();

-- ============================================================
-- 3. AUTO-UPDATE updated_at TRIGGER for vehicles
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$$;

DROP TRIGGER IF EXISTS trg_vehicles_updated_at ON public.vehicles;
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 4. CLEANUP: Drop duplicate/broken RLS policies from 0008/0009
-- ============================================================

-- Drop broken reviews policy that references non-existent 'published' column
DROP POLICY IF EXISTS "public_read_reviews" ON public.reviews;
-- Drop the stale email-hardcoded policies from 0009
DROP POLICY IF EXISTS "staff_manage_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_manage_reviews" ON public.reviews;
DROP POLICY IF EXISTS "staff_manage_inspections" ON public.inspections;
DROP POLICY IF EXISTS "staff_manage_dealers" ON public.dealers;
DROP POLICY IF EXISTS "staff_manage_leads" ON public.leads;
DROP POLICY IF EXISTS "staff_manage_bookings" ON public.bookings;
DROP POLICY IF EXISTS "staff_manage_sell_submissions" ON public.sell_submissions;
-- Drop duplicate anon policies from 0009 (0008 versions kept, then 0010 handles)
DROP POLICY IF EXISTS "anon_insert_leads" ON public.leads;
DROP POLICY IF EXISTS "anon_insert_bookings" ON public.bookings;
DROP POLICY IF EXISTS "anon_insert_sell_submissions" ON public.sell_submissions;
-- Drop the older public_read policies that 0009 created (0010 replaces these)
DROP POLICY IF EXISTS "public_read_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "public_read_inspections" ON public.inspections;
DROP POLICY IF EXISTS "public_read_dealers" ON public.dealers;
-- Drop older 0007 staff_all policies (0010 replaces these with granular ones)
DROP POLICY IF EXISTS "staff_all_vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "staff_all_reviews" ON public.reviews;
DROP POLICY IF EXISTS "staff_all_inspections" ON public.inspections;
DROP POLICY IF EXISTS "staff_all_dealers" ON public.dealers;
DROP POLICY IF EXISTS "staff_all_leads" ON public.leads;
DROP POLICY IF EXISTS "staff_all_bookings" ON public.bookings;
DROP POLICY IF EXISTS "staff_all_sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "staff_all_profiles" ON public.profiles;
-- Drop 0008 duplicate insert policies (0010 handles these)
DROP POLICY IF EXISTS "public_insert_leads" ON public.leads;
DROP POLICY IF EXISTS "public_insert_bookings" ON public.bookings;
DROP POLICY IF EXISTS "public_insert_sell_submissions" ON public.sell_submissions;
-- Drop 0009 profiles policies (0010 handles these)
DROP POLICY IF EXISTS "users_read_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "users_insert_own_profile" ON public.profiles;
-- Drop duplicate saved_vehicles policies (keep granular ones from 0009)
DROP POLICY IF EXISTS "users_saved_vehicles" ON public.saved_vehicles;
