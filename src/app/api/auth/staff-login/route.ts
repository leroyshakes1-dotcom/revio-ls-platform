import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { passcode } = await request.json();
    if (!passcode) {
      return NextResponse.json({ success: false, error: "Passcode is required." }, { status: 400 });
    }

    const masterPasscode = process.env.STAFF_PASSCODE || "REVIO2026";
    if (passcode.trim().toUpperCase() !== masterPasscode.toUpperCase()) {
      return NextResponse.json({ success: false, error: "Invalid staff passcode." }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

    if (!supabaseUrl || !anonKey) {
      return NextResponse.json({ success: false, error: "Database configuration error: Missing Supabase URL or Anon Key." }, { status: 500 });
    }

    const staffEmail = "staff@revioautomotive.com";
    const staffPassword = process.env.STAFF_ACCOUNT_PASSWORD || "RevioStaffPassword2026!";

    // Authenticate directly for fast response
    const anonClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false }
    });

    let { data: authData, error: authError } = await anonClient.auth.signInWithPassword({
      email: staffEmail,
      password: staffPassword
    });

    // If user doesn't exist yet, provision account via admin client (if available) or standard signUp
    if (authError || !authData?.session) {
      if (serviceRoleKey) {
        try {
          const adminClient = createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false }
          });
          const { data: newUser } = await adminClient.auth.admin.createUser({
            email: staffEmail,
            password: staffPassword,
            email_confirm: true
          });

          if (newUser?.user) {
            await Promise.all([
              adminClient.from("profiles").upsert({
                id: newUser.user.id,
                role: "staff",
                full_name: "Revio Staff Account",
                email: staffEmail
              }),
              adminClient.from("staff_users").upsert({
                id: newUser.user.id,
                full_name: "Revio Staff Account",
                email: staffEmail,
                role: "owner"
              })
            ]);
          }
        } catch (err) {
          console.warn("User provisioning retry error:", err);
        }
      } else {
        try {
          await anonClient.auth.signUp({
            email: staffEmail,
            password: staffPassword
          });
        } catch (err) {
          console.warn("SignUp fallback error:", err);
        }
      }

      const retry = await anonClient.auth.signInWithPassword({
        email: staffEmail,
        password: staffPassword
      });
      authData = retry.data;
      authError = retry.error;
    }

    if (authError || !authData?.session) {
      return NextResponse.json({ success: false, error: authError?.message || "Auth failed." }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      session: authData.session
    });

    return NextResponse.json({
      success: true,
      session: authData.session
    });
  } catch (err: any) {
    console.error("Staff login API error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
