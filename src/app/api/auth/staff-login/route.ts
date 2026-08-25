import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const rateLimitMap = new Map<string, { count: number; timestamp: number }>();

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const now = Date.now();
    const windowMs = 60000;
    
    const record = rateLimitMap.get(ip);
    if (record && now - record.timestamp < windowMs) {
      if (record.count >= 5) {
        return NextResponse.json({ success: false, error: "Too many attempts" }, { status: 429 });
      }
      rateLimitMap.set(ip, { count: record.count + 1, timestamp: record.timestamp });
    } else {
      rateLimitMap.set(ip, { count: 1, timestamp: now });
    }

    const { passcode } = await request.json();
    if (!passcode) {
      return NextResponse.json({ success: false, error: "Passcode is required." }, { status: 400 });
    }

    const masterPasscode = process.env.STAFF_PASSCODE;
    if (!masterPasscode) {
      console.error("STAFF_PASSCODE environment variable is not configured.");
      return NextResponse.json({ success: false, error: "Server authentication is misconfigured." }, { status: 500 });
    }

    if (passcode.trim().toUpperCase() !== masterPasscode.trim().toUpperCase()) {
      return NextResponse.json({ success: false, error: "Invalid staff passcode." }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const staffPassword = process.env.STAFF_ACCOUNT_PASSWORD;

    if (!supabaseUrl || !anonKey || !staffPassword) {
      console.error("Missing required Supabase or staff environment variables.");
      return NextResponse.json({ success: false, error: "Server configuration missing." }, { status: 500 });
    }

    const staffEmail = process.env.STAFF_ACCOUNT_EMAIL || "staff@revioautomotive.com";

    const cookieStore = cookies();
    const responseCookies: { name: string; value: string; options: any }[] = [];

    const supabase = createServerClient(supabaseUrl, anonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
            responseCookies.push({ name, value, options });
          });
        },
      },
    });

    let { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: staffEmail,
      password: staffPassword,
    });

    // If user doesn't exist yet, provision account via admin client or standard signUp
    if (authError || !authData?.session) {
      if (serviceRoleKey) {
        try {
          const { createClient } = await import("@supabase/supabase-js");
          const adminClient = createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false },
          });
          const { data: newUser } = await adminClient.auth.admin.createUser({
            email: staffEmail,
            password: staffPassword,
            email_confirm: true,
          });

          if (newUser?.user) {
            await Promise.all([
              adminClient.from("profiles").upsert({
                id: newUser.user.id,
                role: "staff",
                full_name: "Revio Staff Account",
                email: staffEmail,
              }),
              adminClient.from("staff_users").upsert({
                id: newUser.user.id,
                full_name: "Revio Staff Account",
                email: staffEmail,
                role: "owner",
              }),
            ]);
          }
        } catch (err) {
          console.warn("User provisioning retry error:", err);
        }
      } else {
        try {
          await supabase.auth.signUp({
            email: staffEmail,
            password: staffPassword,
          });
        } catch (err) {
          console.warn("SignUp fallback error:", err);
        }
      }

      const retry = await supabase.auth.signInWithPassword({
        email: staffEmail,
        password: staffPassword,
      });
      authData = retry.data;
      authError = retry.error;
    }

    if (authError || !authData?.session) {
      return NextResponse.json({ success: false, error: authError?.message || "Auth failed." }, { status: 401 });
    }

    const res = NextResponse.json({
      success: true,
      session: authData.session,
    });

    // Set SSR cookies on the response object
    responseCookies.forEach(({ name, value, options }) => {
      res.cookies.set(name, value, options);
    });

    // Set staff session cookie
    res.cookies.set("revio_staff_session", "true", {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err: any) {
    console.error("Staff login API error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
