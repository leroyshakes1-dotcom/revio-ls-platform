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

// GET /api/cms/vehicles — fetch all vehicles for CMS
export async function GET(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    let query = admin
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });

    if (status && status !== "all") {
      query = query.eq("status", status);
    }
    if (search) {
      query = query.or(
        `title.ilike.%${search}%,make.ilike.%${search}%,model.ilike.%${search}%,location_city.ilike.%${search}%`
      );
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/vehicles — create new vehicle listing
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();

    const numericPrice = Number(body.price_nad) || 0;
    const numericMarketPrice =
      Number(body.market_price_nad) || Math.round(numericPrice * 1.05);
    const numericMileage = Number(body.mileage_km) || 0;
    const numericHp = Number(body.horsepower) || 200;
    const numericTorque = Number(body.torque_nm) || 400;

    const id = body.id || `veh-${Date.now()}`;
    const payload = {
      id,
      title: body.title || `${body.year} ${body.make} ${body.model}`,
      make: body.make,
      model: body.model,
      year: Number(body.year) || 2024,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: numericMarketPrice,
      market_price_nad: numericMarketPrice,
      mileage: numericMileage,
      mileage_km: numericMileage,
      location_city: body.location_city || "Windhoek",
      dealership: body.dealership || "",
      fuel_type: body.fuel_type || "Petrol",
      transmission: body.transmission || "Automatic",
      gearbox: body.transmission || "Automatic",
      drivetrain: body.drivetrain || "4x4 / AWD",
      body_type: body.body_type || "SUV / Crossover",
      horsepower: numericHp,
      power_hp: numericHp,
      torque_nm: numericTorque,
      engine: body.engine || "2.0L Turbo",
      fuel_consumption: body.fuel_consumption || "7.8 L/100km",
      condition_badge: body.condition_tier || "Platinum",
      condition_tier: body.condition_tier || "Platinum",
      seller_type: body.seller_type || "Certified Dealer",
      hero_image: body.hero_image || "",
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : body.hero_image
          ? [body.hero_image]
          : [],
      youtube_video_id: body.youtube_video_id || null,
      deal_score: Number(body.deal_score) || 9.4,
      inspection_score: Number(body.inspection_score) || 95,
      description: body.description || "",
      featured: Boolean(body.featured),
      status: body.status || "published",
      sold: false,
      color: body.color || null,
      vin: body.vin || null,
      service_history: body.service_history || null,
      owners: body.owners ? Number(body.owners) : null,
    };

    const { data, error } = await admin.from("vehicles").insert([payload]).select();
    if (error) throw error;

    revalidatePath("/marketplace");
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/cms/vehicles — update existing vehicle
export async function PUT(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "Missing vehicle ID" }, { status: 400 });

    const numericHp = fields.horsepower !== undefined ? Number(fields.horsepower) : undefined;
    const numericTorque = fields.torque_nm !== undefined ? Number(fields.torque_nm) : undefined;
    const numericPrice = fields.price_nad !== undefined ? Number(fields.price_nad) : undefined;
    const numericMileage = fields.mileage_km !== undefined ? Number(fields.mileage_km) : undefined;

    const payload: Record<string, any> = { ...fields };
    if (numericHp !== undefined) {
      payload.horsepower = numericHp;
      payload.power_hp = numericHp;
    }
    if (numericTorque !== undefined) payload.torque_nm = numericTorque;
    if (numericPrice !== undefined) {
      payload.price = numericPrice;
      payload.price_nad = numericPrice;
      if (!fields.market_price_nad) {
        payload.market_price = Math.round(numericPrice * 1.05);
        payload.market_price_nad = Math.round(numericPrice * 1.05);
      }
    }
    if (numericMileage !== undefined) {
      payload.mileage = numericMileage;
      payload.mileage_km = numericMileage;
    }
    if (fields.transmission) payload.gearbox = fields.transmission;
    if (fields.condition_tier) payload.condition_badge = fields.condition_tier;

    const { data, error } = await admin
      .from("vehicles")
      .update(payload)
      .eq("id", id)
      .select();
    if (error) throw error;

    revalidatePath("/marketplace");
    revalidatePath(`/marketplace/${id}`);
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/vehicles — delete vehicle by ID
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing vehicle ID" }, { status: 400 });

    const { error } = await admin.from("vehicles").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/marketplace");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
