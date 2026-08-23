-- ============================================================
-- REVIO AUTOMOTIVE — SECURITY PATCH
-- Run AFTER 0005_complete_schema.sql in Supabase SQL Editor
-- https://supabase.com/dashboard/project/nrstwehtokajkfkuhkwh/sql/new
-- ============================================================

-- 1. FIX is_staff() — Add search_path for security
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin', 'owner')
  ) OR EXISTS (
    SELECT 1 FROM public.staff_users 
    WHERE id = auth.uid()
  );
END;
$$;

-- 2. FIX profiles RLS — Prevent users from reading ALL profiles
--    and prevent users from self-escalating their role
DROP POLICY IF EXISTS "public_read_profiles" ON public.profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "users_insert_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "staff_all_profiles" ON public.profiles;

-- Users can only read their own profile; staff can read all
CREATE POLICY "users_read_own_profile" ON public.profiles 
  FOR SELECT USING (auth.uid() = id OR public.is_staff());

-- Users can update their own profile BUT cannot change their role
-- This uses a subquery to ensure the role column stays the same
CREATE POLICY "users_update_own_profile" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id) 
  WITH CHECK (
    auth.uid() = id 
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

-- Users can insert their own profile (on registration)
CREATE POLICY "users_insert_own_profile" ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'customer');

-- Staff can do everything on profiles
CREATE POLICY "staff_all_profiles" ON public.profiles 
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- 3. Verify staff_users table is locked down
-- Only staff can read/write staff_users (already set, but re-enforce)
DROP POLICY IF EXISTS "staff_read_staff_users" ON public.staff_users;
DROP POLICY IF EXISTS "staff_all_staff_users" ON public.staff_users;

CREATE POLICY "staff_read_staff_users" ON public.staff_users 
  FOR SELECT USING (public.is_staff());
CREATE POLICY "staff_all_staff_users" ON public.staff_users 
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ============================================================
-- DONE — Critical RLS vulnerabilities patched
-- ============================================================
