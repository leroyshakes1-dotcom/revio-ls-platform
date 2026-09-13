import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

const getAdmin = getAdminSupabase;

// Exact set of columns confirmed in the live Supabase 'vehicles' table
const VEHICLE_COLUMNS = new Set([
  "id",
  "title",
  "price",
  "market_price",
  "mileage",
  "year",
  "condition_badge",
  "drivetrain",
  "body_type",
  "horsepower",
  "service_history",
  "owners",
  "inspection_score",
  "images",
  "manufacturer_id",
  "make",
  "model",
  "variant",
  "dealer_id",
  "price_nad",
  "market_price_nad",
  "mileage_km",
  "power_hp",
  "gearbox",
  "fuel_type",
  "color",
  "vin",
  "condition_tier",
  "deal_score",
  "location_city",
  "dealership",
  "description",
  "hero_image",
  "seller_type",
  "featured",
  "status",
  "sold",
  "updated_at",
  "transmission",
  "created_at",
  "search_vector",
  "torque_nm",
  "engine",
  "fuel_consumption",
]);

function sanitizeVehicleData(raw: Record<string, any>, isCreate = false): Record<string, any> {
  // Unwrap nested vehicle object if frontend sent { vehicle: { ... } }
  const source = raw.vehicle && typeof raw.vehicle === "object" ? { ...raw.vehicle, ...raw } : { ...raw };
  delete source.vehicle;

  const sanitized: Record<string, any> = {};

  // Numeric coercions
  const numericPrice = source.price_nad !== undefined ? Number(source.price_nad) : source.price !== undefined ? Number(source.price) : undefined;
  if (numericPrice !== undefined && !isNaN(numericPrice)) {
    sanitized.price = numericPrice;
    sanitized.price_nad = numericPrice;
    if (source.market_price_nad === undefined && source.market_price === undefined) {
      sanitized.market_price = Math.round(numericPrice * 1.05);
      sanitized.market_price_nad = Math.round(numericPrice * 1.05);
    }
  }

  const numericMarket = source.market_price_nad !== undefined ? Number(source.market_price_nad) : source.market_price !== undefined ? Number(source.market_price) : undefined;
  if (numericMarket !== undefined && !isNaN(numericMarket)) {
    sanitized.market_price = numericMarket;
    sanitized.market_price_nad = numericMarket;
  }

  const numericMileage = source.mileage_km !== undefined ? Number(source.mileage_km) : source.mileage !== undefined ? Number(source.mileage) : undefined;
  if (numericMileage !== undefined && !isNaN(numericMileage)) {
    sanitized.mileage = numericMileage;
    sanitized.mileage_km = numericMileage;
  }

  const numericHp = source.horsepower !== undefined ? Number(source.horsepower) : source.power_hp !== undefined ? Number(source.power_hp) : undefined;
  if (numericHp !== undefined && !isNaN(numericHp)) {
    sanitized.horsepower = numericHp;
    sanitized.power_hp = numericHp;
  }

  const numericTorque = source.torque_nm !== undefined ? Number(source.torque_nm) : undefined;
  if (numericTorque !== undefined && !isNaN(numericTorque)) {
    sanitized.torque_nm = numericTorque;
  }

  if (source.year !== undefined) sanitized.year = Number(source.year) || 2024;
  if (source.deal_score !== undefined) sanitized.deal_score = Number(source.deal_score) || 9.4;
  if (source.inspection_score !== undefined) sanitized.inspection_score = Number(source.inspection_score) || 95;
  if (source.owners !== undefined) sanitized.owners = source.owners ? Number(source.owners) : null;

  // Mirror aliases
  if (source.transmission) {
    sanitized.transmission = source.transmission;
    sanitized.gearbox = source.transmission;
  } else if (source.gearbox) {
    sanitized.transmission = source.gearbox;
    sanitized.gearbox = source.gearbox;
  }

  if (source.condition_tier) {
    sanitized.condition_tier = source.condition_tier;
    sanitized.condition_badge = source.condition_tier;
  } else if (source.condition_badge) {
    sanitized.condition_tier = source.condition_badge;
    sanitized.condition_badge = source.condition_badge;
  }

  // String / array fields
  const stringFields = [
    "title", "make", "model", "variant", "location_city", "dealership",
    "fuel_type", "drivetrain", "body_type", "engine", "fuel_consumption",
    "seller_type", "hero_image", "description", "color", "vin", "service_history",
    "status", "manufacturer_id", "dealer_id",
  ];
  for (const f of stringFields) {
    if (source[f] !== undefined) sanitized[f] = source[f];
  }

  if (source.featured !== undefined) sanitized.featured = Boolean(source.featured);
  if (source.sold !== undefined) sanitized.sold = Boolean(source.sold);

  // Images handling
  if (Array.isArray(source.images) && source.images.length > 0) {
    sanitized.images = source.images;
    if (!sanitized.hero_image) sanitized.hero_image = source.images[0];
  } else if (source.hero_image) {
    sanitized.hero_image = source.hero_image;
    sanitized.images = [source.hero_image];
  }

  if (isCreate) {
    sanitized.id = source.id || `veh-${Date.now()}`;
    if (!sanitized.status) sanitized.status = "published";
    if (sanitized.sold === undefined) sanitized.sold = false;
    if (!sanitized.location_city) sanitized.location_city = "Windhoek";
    if (!sanitized.drivetrain) sanitized.drivetrain = "4x4 / AWD";
    if (!sanitized.body_type) sanitized.body_type = "SUV / Crossover";
  }

  sanitized.updated_at = new Date().toISOString();

  // Foreign key sanitization: dealer_id and manufacturer_id must be valid UUIDs, otherwise null
  const isUuid = (str: any) => typeof str === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
  if (sanitized.dealer_id !== undefined) {
    sanitized.dealer_id = isUuid(sanitized.dealer_id) ? sanitized.dealer_id : null;
  }
  if (sanitized.manufacturer_id !== undefined) {
    sanitized.manufacturer_id = isUuid(sanitized.manufacturer_id) ? sanitized.manufacturer_id : null;
  }

  // Strict whitelist filtering: remove ANY key not confirmed in the database
  const finalPayload: Record<string, any> = {};
  for (const [key, value] of Object.entries(sanitized)) {
    if (VEHICLE_COLUMNS.has(key)) {
      finalPayload[key] = value;
    }
  }

  return finalPayload;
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
    const raw = await req.json();
    const payload = sanitizeVehicleData(raw, true);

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
    const raw = await req.json();
    const id = raw.id;
    if (!id) return NextResponse.json({ error: "Missing vehicle ID" }, { status: 400 });

    const payload = sanitizeVehicleData(raw, false);
    // Do not update the primary key id
    delete payload.id;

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

    // Unlink dependent tables to avoid foreign key constraint violations
    await Promise.allSettled([
      admin.from("bookings").update({ vehicle_id: null }).eq("vehicle_id", id),
      admin.from("inspections").update({ vehicle_id: null }).eq("vehicle_id", id),
      admin.from("reviews").update({ vehicle_id: null }).eq("vehicle_id", id),
    ]);

    const { error } = await admin.from("vehicles").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/marketplace");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
