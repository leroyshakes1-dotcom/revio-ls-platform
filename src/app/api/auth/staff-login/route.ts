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
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return NextResponse.json({ success: false, error: "Database configuration error." }, { status: 500 });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false }
    });

    const staffEmail = "staff@revioautomotive.com";
    const staffPassword = process.env.STAFF_ACCOUNT_PASSWORD || "RevioStaffPassword2026!";

    // Create user if not exists (ignored if user already exists)
    try {
      const { data: newUser } = await adminClient.auth.admin.createUser({
        email: staffEmail,
        password: staffPassword,
        email_confirm: true
      });

      if (newUser?.user) {
        // Upsert profile role
        await adminClient.from("profiles").upsert({
          id: newUser.user.id,
          role: "staff",
          full_name: "Revio Staff Account",
          email: staffEmail
        });

        // Upsert staff_users record
        await adminClient.from("staff_users").upsert({
          id: newUser.user.id,
          full_name: "Revio Staff Account",
          email: staffEmail,
          role: "owner"
        });
      }
    } catch (err) {
      console.warn("Staff user creation check note:", err);
    }

    // Authenticate client-side session using standard auth
    const anonClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false }
    });

    const { data: authData, error: authError } = await anonClient.auth.signInWithPassword({
      email: staffEmail,
      password: staffPassword
    });

    if (authError || !authData.session) {
      return NextResponse.json({ success: false, error: authError?.message || "Auth failed." }, { status: 401 });
    }

    // Verify database profile synchronization
    try {
      const userId = authData.session.user.id;
      await adminClient.from("profiles").upsert({
        id: userId,
        role: "staff",
        full_name: "Revio Staff Account",
        email: staffEmail
      });

      await adminClient.from("staff_users").upsert({
        id: userId,
        full_name: "Revio Staff Account",
        email: staffEmail,
        role: "owner"
      });
    } catch (dbErr) {
      console.warn("Staff profile check sync note:", dbErr);
    }

    return NextResponse.json({
      success: true,
      session: authData.session
    });
  } catch (err: any) {
    console.error("Staff login API error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
