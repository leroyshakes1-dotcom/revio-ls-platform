import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

const getAdmin = getAdminSupabase;

// GET /api/cms/dealers
export async function GET() {
  try {
    const admin = getAdmin();
    const { data, error } = await admin
      .from("dealers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/dealers — create dealer
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const isUuid = (str: any) => typeof str === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
    const id = (body.id && isUuid(body.id)) ? body.id : crypto.randomUUID();
    const slug = (body.company_name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const payload = { ...body, id, slug, verified: true, status: "active" };
    const { data, error } = await admin.from("dealers").insert([payload]).select();
    if (error) throw error;
    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/cms/dealers — update dealer
export async function PUT(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "Missing dealer ID" }, { status: 400 });
    const slug = (fields.company_name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data, error } = await admin
      .from("dealers")
      .update({ ...fields, slug, verified: true, status: "active" })
      .eq("id", id)
      .select();
    if (error) throw error;
    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/dealers — delete dealer
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing dealer ID" }, { status: 400 });
    // Unlink any vehicles associated with this dealer first
    await admin.from("vehicles").update({ dealer_id: null }).eq("dealer_id", id);
    const { error } = await admin.from("dealers").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
