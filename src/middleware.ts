import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const REDIRECT_MAP: Record<string, string> = {
  "/admin": "/cms",
  "/admin/vehicles": "/cms/listings",
  "/admin/bookings": "/cms/bookings",
  "/admin/leads": "/cms/leads",
  "/admin/inspections": "/cms/inspections",
  "/admin/blog": "/cms/articles",
  "/admin/reviews": "/cms/reviews",
  "/admin/users": "/cms/users",
  "/dashboard": "/cms",
};

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // 1. Handle Admin/Dashboard redirects to CMS (Phase 3.2 consolidation)
  if (pathname in REDIRECT_MAP) {
    const url = request.nextUrl.clone();
    url.pathname = REDIRECT_MAP[pathname];
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin/")) {
    const subpath = pathname.substring(7); // after '/admin/'
    const targetKey = `/admin/${subpath}`;
    const target = REDIRECT_MAP[targetKey] || "/cms";
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url);
  }

  // 2. Route Protection (Phase 1.6)
  if (
    (pathname.startsWith("/admin") ||
      pathname.startsWith("/cms") ||
      pathname.startsWith("/dashboard")) &&
    !pathname.startsWith("/cms/login")
  ) {
    const hasStaffSessionCookie = request.cookies.get("revio_staff_session")?.value === "true";
    if (hasStaffSessionCookie) {
      return response;
    }

    if (user) {
      if (user.email === "staff@revioautomotive.com" || user.email?.endsWith("@revio.com") || user.email?.includes("admin")) {
        return response;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
        
      if (profile && ['staff', 'admin', 'owner'].includes(profile.role)) {
        return response;
      }

      const { data: staffUser } = await supabase
        .from('staff_users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (staffUser && ['staff', 'admin', 'owner', 'sales'].includes(staffUser.role)) {
        return response;
      }
    }

    const url = request.nextUrl.clone();
    url.pathname = pathname.startsWith("/cms") ? "/cms/login" : "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/cms/:path*",
    "/dashboard/:path*",
  ],
};
