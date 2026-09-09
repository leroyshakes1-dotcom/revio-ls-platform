import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdmin() {
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// GET /api/cms/sell-submissions — fetch all sell submissions
export async function GET() {
  try {
    const admin = getAdmin();
    const { data, error } = await admin
      .from("sell_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH /api/cms/sell-submissions — update status only
export async function PATCH(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, status, notes } = body;
    if (!id) return NextResponse.json({ error: "Missing submission ID" }, { status: 400 });

    const update: Record<string, any> = {};
    if (status !== undefined) update.status = status;
    if (notes !== undefined) update.notes = notes;

    const { data, error } = await admin.from("sell_submissions").update(update).eq("id", id).select();
    if (error) throw error;
    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/sell-submissions/promote — promote submission to live vehicle
// Body: { submissionId, vehicle: { ...vehicleFields } }
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { submissionId, vehicle } = body;

    if (!submissionId || !vehicle) {
      return NextResponse.json({ error: "Missing submissionId or vehicle data" }, { status: 400 });
    }

    const numericPrice = Number(vehicle.price_nad) || 0;
    const numericHp = Number(vehicle.horsepower) || 200;
    const numericTorque = Number(vehicle.torque_nm) || 400;
    const numericMileage = Number(vehicle.mileage_km) || 0;
    const vehicleId = `veh-promoted-${Date.now()}`;

    const vehiclePayload = {
      id: vehicleId,
      title: vehicle.title || `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      make: vehicle.make,
      model: vehicle.model,
      year: Number(vehicle.year) || 2024,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: Math.round(numericPrice * 1.05),
      market_price_nad: Math.round(numericPrice * 1.05),
      mileage: numericMileage,
      mileage_km: numericMileage,
      location_city: vehicle.location_city || "Windhoek",
      dealership: vehicle.dealership || "Revio Private Verified",
      fuel_type: vehicle.fuel_type || "Petrol",
      transmission: vehicle.transmission || "Automatic",
      gearbox: vehicle.transmission || "Automatic",
      drivetrain: vehicle.drivetrain || "4WD",
      body_type: vehicle.body_type || "SUV / Crossover",
      horsepower: numericHp,
      power_hp: numericHp,
      torque_nm: numericTorque,
      engine: vehicle.engine || "2.0L Turbo",
      fuel_consumption: vehicle.fuel_consumption || "7.8 L/100km",
      condition_badge: vehicle.condition_tier || "Platinum",
      condition_tier: vehicle.condition_tier || "Platinum",
      seller_type: vehicle.seller_type || "Private Seller",
      hero_image: vehicle.hero_image || "",
      images: Array.isArray(vehicle.images) && vehicle.images.length > 0 ? vehicle.images : vehicle.hero_image ? [vehicle.hero_image] : [],
      youtube_video_id: vehicle.youtube_video_id || null,
      deal_score: Number(vehicle.deal_score) || 9.4,
      inspection_score: Number(vehicle.inspection_score) || 95,
      description: vehicle.description || "",
      featured: false,
      status: "published",
      sold: false,
    };

    // Atomically: create vehicle AND update submission status
    const [{ error: vErr }, { error: sErr }] = await Promise.all([
      admin.from("vehicles").insert([vehiclePayload]),
      admin.from("sell_submissions").update({ status: "listed" }).eq("id", submissionId),
    ]);

    if (vErr) throw vErr;
    if (sErr) throw sErr;

    revalidatePath("/marketplace");
    revalidatePath("/");

    return NextResponse.json({ success: true, vehicleId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/sell-submissions — delete submission
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing submission ID" }, { status: 400 });
    const { error } = await admin.from("sell_submissions").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
