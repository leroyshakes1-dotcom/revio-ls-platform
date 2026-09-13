import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

const getAdmin = getAdminSupabase;

// Valid staff roles
const VALID_ROLES = ["owner", "admin", "editor", "sales", "inspector"];

// GET /api/cms/users — list all staff users
export async function GET() {
  try {
    const admin = getAdmin();

    // Query profiles
    const { data: profiles, error: pError } = await admin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (pError) throw pError;

    // Query staff_users
    const { data: staffList } = await admin
      .from("staff_users")
      .select("*");

    const staffMap = new Map((staffList || []).map((s) => [s.id, s]));

    // Merge profiles and staff_users
    const users = (profiles || []).map((p) => {
      const s = staffMap.get(p.id);
      return {
        id: p.id,
        email: p.email || s?.email || "Unknown",
        full_name: p.full_name || p.name || s?.full_name || "Staff Member",
        role: p.role || s?.role || "sales",
        created_at: p.created_at || s?.created_at || new Date().toISOString(),
      };
    });

    return NextResponse.json({ data: users });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/users — invite/create new staff user
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { email, password, full_name, role } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const assignedRole = VALID_ROLES.includes(role) ? role : "sales";

    // 1. Create auth user in Supabase Auth
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: full_name || email.split("@")[0],
        role: assignedRole,
      },
    });

    if (authError) {
      // If user already exists in auth, find them
      if (authError.message.includes("already been registered")) {
        const { data: listData } = await admin.auth.admin.listUsers();
        const existing = (listData?.users as any[])?.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
        if (existing) {
          // Update profile and staff_user role
          await Promise.all([
            admin.from("profiles").upsert({
              id: existing.id,
              email,
              full_name: full_name || existing.email?.split("@")[0],
              role: assignedRole,
              created_at: new Date().toISOString(),
            }),
            admin.from("staff_users").upsert({
              id: existing.id,
              email,
              full_name: full_name || existing.email?.split("@")[0],
              role: assignedRole,
              created_at: new Date().toISOString(),
            }),
          ]);
          return NextResponse.json({
            success: true,
            message: `User already existed in Auth. Updated profile and staff role to '${assignedRole}'.`,
            user: { id: existing.id, email, full_name, role: assignedRole },
          });
        }
      }
      throw authError;
    }

    const newUserId = authData.user.id;

    // 2. Insert into profiles table
    await admin.from("profiles").upsert({
      id: newUserId,
      email,
      full_name: full_name || email.split("@")[0],
      role: assignedRole,
      created_at: new Date().toISOString(),
    });

    // 3. Insert into staff_users table
    await admin.from("staff_users").upsert({
      id: newUserId,
      email,
      full_name: full_name || email.split("@")[0],
      role: assignedRole,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUserId,
        email,
        full_name: full_name || email.split("@")[0],
        role: assignedRole,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH /api/cms/users — update user role across profiles and staff_users
export async function PATCH(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, role } = body;

    if (!id || !role) {
      return NextResponse.json({ error: "Missing user id or role" }, { status: 400 });
    }

    const assignedRole = VALID_ROLES.includes(role) ? role : "sales";

    // Synchronize both profiles and staff_users tables
    const [{ error: pErr }, { error: sErr }] = await Promise.all([
      admin.from("profiles").update({ role: assignedRole }).eq("id", id),
      admin.from("staff_users").update({ role: assignedRole }).eq("id", id),
    ]);

    if (pErr && sErr) throw pErr || sErr;

    // Also update auth user metadata if possible
    try {
      await admin.auth.admin.updateUserById(id, {
        user_metadata: { role: assignedRole },
      });
    } catch {}

    return NextResponse.json({ success: true, id, role: assignedRole });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/users — remove staff user
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Missing user ID" }, { status: 400 });

    // Unlink assigned staff from leads and bookings to prevent foreign key errors
    await Promise.allSettled([
      admin.from("leads").update({ assigned_staff_id: null }).eq("assigned_staff_id", id),
      admin.from("bookings").update({ assigned_staff_id: null }).eq("assigned_staff_id", id),
    ]);

    // Remove from staff_users and reset profile role to customer
    await Promise.all([
      admin.from("staff_users").delete().eq("id", id),
      admin.from("profiles").update({ role: "customer" }).eq("id", id),
    ]);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
