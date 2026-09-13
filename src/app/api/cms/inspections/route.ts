import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

const getAdmin = getAdminSupabase;

// GET /api/cms/inspections — fetch all inspection reports
export async function GET() {
  try {
    const admin = getAdmin();
    const { data, error } = await admin
      .from("inspections")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/inspections — create inspection report
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const id = body.id || `insp-${Date.now()}`;
    const overall = Number(body.overall_score) || 95;
    const payload: Record<string, any> = {
      ...body,
      id,
      overall_score: overall,
      exterior_score: Number(body.exterior_score) || 96,
      interior_score: Number(body.interior_score) || 94,
      mechanical_score: Number(body.mechanical_score) || 95,
      paint_thickness_avg: Number(body.paint_thickness_avg) || 110,
    };
    if (!payload.vehicle_id || payload.vehicle_id === "" || payload.vehicle_id === "null") {
      delete payload.vehicle_id;
    }

    const { data, error } = await admin.from("inspections").insert([payload]).select();
    if (error) throw error;

    // Sync inspection_score back to vehicles table safely
    if (payload.vehicle_id) {
      try {
        await admin
          .from("vehicles")
          .update({ inspection_score: overall })
          .eq("id", payload.vehicle_id);
      } catch {}
    }

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/cms/inspections — update inspection report
export async function PUT(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "Missing inspection ID" }, { status: 400 });

    const overall = Number(fields.overall_score) || 95;
    const payload: Record<string, any> = {
      ...fields,
      overall_score: overall,
      exterior_score: Number(fields.exterior_score) || 96,
      interior_score: Number(fields.interior_score) || 94,
      mechanical_score: Number(fields.mechanical_score) || 95,
      paint_thickness_avg: Number(fields.paint_thickness_avg) || 110,
    };
    if (payload.vehicle_id !== undefined && (!payload.vehicle_id || payload.vehicle_id === "" || payload.vehicle_id === "null")) {
      payload.vehicle_id = null;
    }

    const { data, error } = await admin.from("inspections").update(payload).eq("id", id).select();
    if (error) throw error;

    if (payload.vehicle_id) {
      try {
        await admin
          .from("vehicles")
          .update({ inspection_score: overall })
          .eq("id", payload.vehicle_id);
      } catch {}
    }

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/inspections — delete inspection
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing inspection ID" }, { status: 400 });
    const { error } = await admin.from("inspections").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
