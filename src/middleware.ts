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
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      if (pathname.startsWith("/cms")) {
        url.pathname = "/cms/login";
      }
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    // Verify role (Phase 1.1 / 1.6)
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role || "customer";

    if (pathname.startsWith("/admin") && role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/cms") && role !== "admin" && role !== "staff") {
      const url = request.nextUrl.clone();
      url.pathname = "/cms/login";
      return NextResponse.redirect(url);
    }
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
