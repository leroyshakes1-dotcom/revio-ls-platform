-- ============================================================
-- REVIO AUTOMOTIVE — GRANT PUBLIC INSERT ACCESS (RLS FIX)
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/nrstwehtokajkfkuhkwh/sql/new
-- ============================================================

-- 1. Grant table access to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

-- 2. LEADS: Allow any visitor (anon & authenticated) to insert
DROP POLICY IF EXISTS "public_insert_leads" ON public.leads;
CREATE POLICY "public_insert_leads" ON public.leads 
  FOR INSERT TO anon, authenticated 
  WITH CHECK (true);

-- 3. SELL SUBMISSIONS: Allow any visitor to submit car for valuation
DROP POLICY IF EXISTS "public_insert_sell_submissions" ON public.sell_submissions;
CREATE POLICY "public_insert_sell_submissions" ON public.sell_submissions 
  FOR INSERT TO anon, authenticated 
  WITH CHECK (true);

-- 4. BOOKINGS: Allow any visitor to book test drives & inspections
DROP POLICY IF EXISTS "public_insert_bookings" ON public.bookings;
CREATE POLICY "public_insert_bookings" ON public.bookings 
  FOR INSERT TO anon, authenticated 
  WITH CHECK (true);

-- 5. SAVED VEHICLES: Allow users to manage saved vehicles
DROP POLICY IF EXISTS "users_saved_vehicles" ON public.saved_vehicles;
CREATE POLICY "users_saved_vehicles" ON public.saved_vehicles 
  FOR ALL TO authenticated 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);
