-- Migration 0010: Security Hardening — is_staff() function + RLS rewrite

-- 1. Create the is_staff() function
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$$
DECLARE
  _role text;
BEGIN
  SELECT role INTO _role FROM public.profiles WHERE id = auth.uid();
  IF _role IN ('staff', 'admin', 'owner') THEN RETURN true; END IF;
  SELECT role INTO _role FROM public.staff_users WHERE id = auth.uid();
  IF _role IN ('staff', 'admin', 'owner', 'sales') THEN RETURN true; END IF;
  RETURN false;
END;
$$$;

GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;

-- 2. Vehicles
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff can manage vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Anyone can view vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "vehicles_select_policy" ON public.vehicles;
DROP POLICY IF EXISTS "vehicles_insert_policy" ON public.vehicles;
DROP POLICY IF EXISTS "vehicles_update_policy" ON public.vehicles;
DROP POLICY IF EXISTS "vehicles_delete_policy" ON public.vehicles;
DROP POLICY IF EXISTS "Public can view published vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Staff can insert vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Staff can update vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Staff can delete vehicles" ON public.vehicles;
CREATE POLICY "Public can view published vehicles" ON public.vehicles FOR SELECT USING (true);
CREATE POLICY "Staff can insert vehicles" ON public.vehicles FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Staff can update vehicles" ON public.vehicles FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete vehicles" ON public.vehicles FOR DELETE USING (public.is_staff());

-- 3. Dealers
ALTER TABLE public.dealers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff can manage dealers" ON public.dealers;
DROP POLICY IF EXISTS "Anyone can view dealers" ON public.dealers;
DROP POLICY IF EXISTS "dealers_select_policy" ON public.dealers;
DROP POLICY IF EXISTS "dealers_all_policy" ON public.dealers;
DROP POLICY IF EXISTS "Public can view dealers" ON public.dealers;
DROP POLICY IF EXISTS "Staff can insert dealers" ON public.dealers;
DROP POLICY IF EXISTS "Staff can update dealers" ON public.dealers;
DROP POLICY IF EXISTS "Staff can delete dealers" ON public.dealers;
CREATE POLICY "Public can view dealers" ON public.dealers FOR SELECT USING (true);
CREATE POLICY "Staff can insert dealers" ON public.dealers FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Staff can update dealers" ON public.dealers FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete dealers" ON public.dealers FOR DELETE USING (public.is_staff());

-- 4. Reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff can manage reviews" ON public.reviews;
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;
DROP POLICY IF EXISTS "reviews_select_policy" ON public.reviews;
DROP POLICY IF EXISTS "reviews_all_policy" ON public.reviews;
DROP POLICY IF EXISTS "Public can view reviews" ON public.reviews;
DROP POLICY IF EXISTS "Staff can insert reviews" ON public.reviews;
DROP POLICY IF EXISTS "Staff can update reviews" ON public.reviews;
DROP POLICY IF EXISTS "Staff can delete reviews" ON public.reviews;
CREATE POLICY "Public can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Staff can insert reviews" ON public.reviews FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Staff can update reviews" ON public.reviews FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete reviews" ON public.reviews FOR DELETE USING (public.is_staff());

-- 5. Inspections
ALTER TABLE public.inspections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff can manage inspections" ON public.inspections;
DROP POLICY IF EXISTS "Anyone can view inspections" ON public.inspections;
DROP POLICY IF EXISTS "inspections_select_policy" ON public.inspections;
DROP POLICY IF EXISTS "inspections_all_policy" ON public.inspections;
DROP POLICY IF EXISTS "Public can view inspections" ON public.inspections;
DROP POLICY IF EXISTS "Staff can insert inspections" ON public.inspections;
DROP POLICY IF EXISTS "Staff can update inspections" ON public.inspections;
DROP POLICY IF EXISTS "Staff can delete inspections" ON public.inspections;
CREATE POLICY "Public can view inspections" ON public.inspections FOR SELECT USING (true);
CREATE POLICY "Staff can insert inspections" ON public.inspections FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Staff can update inspections" ON public.inspections FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete inspections" ON public.inspections FOR DELETE USING (public.is_staff());

-- 6. Blog posts
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Staff can manage blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Anyone can view blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "blog_posts_select_policy" ON public.blog_posts;
DROP POLICY IF EXISTS "blog_posts_all_policy" ON public.blog_posts;
DROP POLICY IF EXISTS "Public can view published posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Staff can insert posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Staff can update posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Staff can delete posts" ON public.blog_posts;
CREATE POLICY "Public can view published posts" ON public.blog_posts FOR SELECT USING (true);
CREATE POLICY "Staff can insert posts" ON public.blog_posts FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Staff can update posts" ON public.blog_posts FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete posts" ON public.blog_posts FOR DELETE USING (public.is_staff());

-- 7. Sell submissions (public insert, staff manage)
ALTER TABLE public.sell_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sell_submissions_select_policy" ON public.sell_submissions;
DROP POLICY IF EXISTS "sell_submissions_insert_policy" ON public.sell_submissions;
DROP POLICY IF EXISTS "sell_submissions_all_policy" ON public.sell_submissions;
DROP POLICY IF EXISTS "Anyone can submit sell requests" ON public.sell_submissions;
DROP POLICY IF EXISTS "Staff can manage sell submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "Public can insert sell_submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "Staff can view sell submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "Staff can update sell submissions" ON public.sell_submissions;
DROP POLICY IF EXISTS "Staff can delete sell submissions" ON public.sell_submissions;
CREATE POLICY "Anyone can submit sell requests" ON public.sell_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff can view sell submissions" ON public.sell_submissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff can update sell submissions" ON public.sell_submissions FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete sell submissions" ON public.sell_submissions FOR DELETE USING (public.is_staff());

-- 8. Bookings (public insert, staff manage)
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "bookings_select_policy" ON public.bookings;
DROP POLICY IF EXISTS "bookings_insert_policy" ON public.bookings;
DROP POLICY IF EXISTS "bookings_all_policy" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can book" ON public.bookings;
DROP POLICY IF EXISTS "Staff can manage bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public can insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.bookings;
DROP POLICY IF EXISTS "Staff can view bookings" ON public.bookings;
DROP POLICY IF EXISTS "Staff can update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Staff can delete bookings" ON public.bookings;
CREATE POLICY "Anyone can create bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff can view bookings" ON public.bookings FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff can update bookings" ON public.bookings FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete bookings" ON public.bookings FOR DELETE USING (public.is_staff());

-- 9. Leads (public insert, staff manage)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leads_select_policy" ON public.leads;
DROP POLICY IF EXISTS "leads_insert_policy" ON public.leads;
DROP POLICY IF EXISTS "leads_all_policy" ON public.leads;
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;
DROP POLICY IF EXISTS "Staff can manage leads" ON public.leads;
DROP POLICY IF EXISTS "Public can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Staff can view leads" ON public.leads;
DROP POLICY IF EXISTS "Staff can update leads" ON public.leads;
DROP POLICY IF EXISTS "Staff can delete leads" ON public.leads;
CREATE POLICY "Anyone can submit leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff can view leads" ON public.leads FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff can update leads" ON public.leads FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff can delete leads" ON public.leads FOR DELETE USING (public.is_staff());

-- 10. Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_all_policy" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff can insert profiles" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_staff());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Staff can insert profiles" ON public.profiles FOR INSERT WITH CHECK (public.is_staff());

-- 11. Staff users
ALTER TABLE public.staff_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "staff_users_select_policy" ON public.staff_users;
DROP POLICY IF EXISTS "staff_users_all_policy" ON public.staff_users;
DROP POLICY IF EXISTS "Staff can view staff users" ON public.staff_users;
DROP POLICY IF EXISTS "Staff can manage staff users" ON public.staff_users;
CREATE POLICY "Staff can view staff users" ON public.staff_users FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff can manage staff users" ON public.staff_users FOR ALL USING (public.is_staff());
