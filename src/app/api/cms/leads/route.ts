import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

const getAdmin = getAdminSupabase;

// GET /api/cms/leads — fetch all leads
export async function GET() {
  try {
    const admin = getAdmin();
    const { data, error } = await admin
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH /api/cms/leads — update lead status
export async function PATCH(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, status, assigned_staff_id, notes } = body;
    if (!id) return NextResponse.json({ error: "Missing lead ID" }, { status: 400 });

    const update: Record<string, any> = {};
    if (status !== undefined) update.status = status;
    if (assigned_staff_id !== undefined) {
      update.assigned_staff_id = (assigned_staff_id && assigned_staff_id !== "" && assigned_staff_id !== "null") ? assigned_staff_id : null;
    }
    if (notes !== undefined) update.notes = notes;

    const { data, error } = await admin.from("leads").update(update).eq("id", id).select();
    if (error) throw error;
    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/leads — delete lead
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing lead ID" }, { status: 400 });
    const { error } = await admin.from("leads").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
