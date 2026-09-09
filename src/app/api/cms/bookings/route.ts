import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdmin() {
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// GET /api/cms/bookings — fetch all bookings
export async function GET() {
  try {
    const admin = getAdmin();
    const { data, error } = await admin
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH /api/cms/bookings — update booking status and/or admin notes
export async function PATCH(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, status, admin_notes, assigned_staff_id } = body;
    if (!id) return NextResponse.json({ error: "Missing booking ID" }, { status: 400 });

    const update: Record<string, any> = {};
    if (status !== undefined) update.status = status;
    if (admin_notes !== undefined) update.admin_notes = admin_notes;
    if (assigned_staff_id !== undefined) update.assigned_staff_id = assigned_staff_id;

    const { data, error } = await admin.from("bookings").update(update).eq("id", id).select();
    if (error) throw error;
    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/bookings — delete booking
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing booking ID" }, { status: 400 });
    const { error } = await admin.from("bookings").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
