import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const KNOWN_MAKES = [
  "Porsche", "Toyota", "Ford", "BMW", "Mercedes-Benz", "KIA",
  "Foton", "Hyundai", "Chery", "Omoda", "Mahindra", "Volkswagen", "Audi",
  "Nissan", "Land Rover", "Range Rover", "Jeep", "Isuzu", "Mitsubishi", "Volvo"
];

function extractMakeModel(title?: string, existingMake?: string, existingModel?: string) {
  if (existingMake && existingMake !== "Unknown" && existingMake.trim().length > 0) {
    return { make: existingMake, model: existingModel || "" };
  }
  if (!title) return { make: "Unknown", model: existingModel || "" };

  const cleanTitle = title.replace(/^\d{4}\s+/, "").trim();
  for (const m of KNOWN_MAKES) {
    if (cleanTitle.toLowerCase().startsWith(m.toLowerCase())) {
      const canonicalMake = m === "Mercedes" ? "Mercedes-Benz" : m === "Kia" ? "KIA" : m === "VW" ? "Volkswagen" : m;
      const parsedModel = cleanTitle.slice(m.length).trim();
      return { make: canonicalMake, model: existingModel || parsedModel };
    }
  }

  const parts = cleanTitle.split(" ");
  return { make: parts[0] || "Unknown", model: existingModel || parts.slice(1).join(" ") };
}

async function main() {
  console.log("=== 1. SYNCING AND ENRICHING VEHICLES IN SUPABASE ===");
  const { data: vehicles, error: vErr } = await supabase.from("vehicles").select("*");
  if (vErr) {
    console.error("Failed to query vehicles:", vErr);
    return;
  }

  for (const v of vehicles) {
    const { make, model } = extractMakeModel(v.title, v.make, v.model);
    const heroImage =
      v.hero_image ||
      (Array.isArray(v.images) && v.images.length > 0 ? v.images[0] : null) ||
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80";

    const price = Number(v.price_nad ?? v.price ?? 0);
    const mileage = Number(v.mileage_km ?? v.mileage ?? 0);
    const horsepower = Number(v.power_hp ?? v.horsepower ?? 220);

    // Feature top showcase cars for hero spotlight
    const isFeatured =
      v.id.includes("porsche") ||
      v.id.includes("toyota-land-cruiser") ||
      v.id.includes("ranger-raptor") ||
      v.id.includes("m340i") ||
      v.id.includes("glc200") ||
      v.featured === true;

    const updates: any = {
      make,
      model,
      hero_image: heroImage,
      price: price,
      price_nad: price,
      mileage: mileage,
      mileage_km: mileage,
      horsepower: horsepower,
      power_hp: horsepower,
      featured: isFeatured,
      gearbox: v.gearbox || v.transmission || "Automatic",
      fuel_type: v.fuel_type || "Petrol",
      location_city: v.location_city || "Windhoek",
      dealership: v.dealership || "Revio Motors Windhoek",
      condition_tier: v.condition_tier || "Platinum",
      deal_score: v.deal_score || 9.4,
      inspection_score: v.inspection_score || 97,
    };

    const { error: upErr } = await supabase.from("vehicles").update(updates).eq("id", v.id);
    if (upErr) {
      console.warn(`Error updating vehicle ${v.id}:`, upErr.message);
    } else {
      console.log(`Updated vehicle [${v.id}]: make=${make}, model=${model}, featured=${isFeatured}`);
    }
  }

  console.log("\n=== 2. SEEDING CERTIFIED DEALERSHIPS IN SUPABASE ===");
  const { count: dealerCount } = await supabase.from("dealers").select("*", { count: "exact", head: true });
  if (!dealerCount || dealerCount === 0) {
    const initialDealers = [
      {
        id: "a0000000-0000-0000-0000-000000000001",
        company_name: "Revio Motors Windhoek",
        slug: "revio-motors-windhoek",
        city: "Windhoek",
        contact_name: "Liam Steenkamp",
        phone: "+264 61 240 800",
        email: "sales@revioautomotive.com",
        verified: true,
        status: "active",
      },
      {
        id: "a0000000-0000-0000-0000-000000000002",
        company_name: "Indongo Toyota Windhoek",
        slug: "indongo-toyota-windhoek",
        city: "Windhoek",
        contact_name: "Dawie Van Der Walt",
        phone: "+264 61 292 2000",
        email: "sales@indongotoyota.com.na",
        verified: true,
        status: "active",
      },
      {
        id: "a0000000-0000-0000-0000-000000000003",
        company_name: "Pupkewitz BMW Windhoek",
        slug: "pupkewitz-bmw-windhoek",
        city: "Windhoek",
        contact_name: "Hannes Coetzee",
        phone: "+264 61 298 1000",
        email: "info@pupkewitz-motors.com",
        verified: true,
        status: "active",
      },
      {
        id: "a0000000-0000-0000-0000-000000000004",
        company_name: "M&Z Motors Mercedes-Benz",
        slug: "mz-motors-mercedes-benz",
        city: "Windhoek",
        contact_name: "Stefanus Marais",
        phone: "+264 61 277 800",
        email: "sales@mzmotors.com.na",
        verified: true,
        status: "active",
      },
      {
        id: "a0000000-0000-0000-0000-000000000005",
        company_name: "Novel Ford Windhoek",
        slug: "novel-ford-windhoek",
        city: "Windhoek",
        contact_name: "Johan Pretorius",
        phone: "+264 61 292 4000",
        email: "novel@novel.com.na",
        verified: true,
        status: "active",
      }
    ];

    const { error: dErr } = await supabase.from("dealers").insert(initialDealers);
    if (dErr) {
      console.warn("Error inserting dealers:", dErr.message);
    } else {
      console.log(`Inserted ${initialDealers.length} verified dealerships!`);
    }
  } else {
    console.log(`Dealers already exist (${dealerCount} records).`);
  }

  console.log("\n=== 3. SEEDING INSPECTIONS IN SUPABASE ===");
  const { count: inspCount } = await supabase.from("inspections").select("*", { count: "exact", head: true });
  if (!inspCount || inspCount === 0) {
    const initialInspections = [
      {
        id: "insp-porsche-911-gt3",
        vehicle_id: "porsche-911-gt3-2024",
        inspector_name: "Herman van Zyl (Revio Master Inspector #04)",
        overall_score: 99,
        exterior_score: 99,
        interior_score: 98,
        mechanical_score: 100,
        paint_thickness_avg: 114,
        diagnostic_codes: "OBD-II Clean — Zero Active Fault Codes",
        notes: "Factory original paint across all panels (110-116 µm). Ceramic brakes show 99% pad remaining. DME report clean with zero rev over-revs in Range 1-6.",
        status: "completed",
      },
      {
        id: "insp-lc300-gr",
        vehicle_id: "toyota-land-cruiser-300-gr",
        inspector_name: "Herman van Zyl (Revio Master Inspector #04)",
        overall_score: 97,
        exterior_score: 96,
        interior_score: 98,
        mechanical_score: 98,
        paint_thickness_avg: 118,
        diagnostic_codes: "OBD-II Clean — E-KDSS Active & Tested",
        notes: "Full franchise service record verified at Indongo Toyota. Chassis zero rust or off-road underbody impacts.",
        status: "completed",
      },
      {
        id: "insp-ranger-raptor",
        vehicle_id: "ford-ranger-raptor-3.0-v6",
        inspector_name: "Dawie Van Der Walt (Lead Telemetry Technician)",
        overall_score: 98,
        exterior_score: 97,
        interior_score: 98,
        mechanical_score: 99,
        paint_thickness_avg: 112,
        diagnostic_codes: "FOX Live Valve Telemetry Verified Clean",
        notes: "Baja mode anti-lag and FOX damper electronic valves cycle with zero stored DTCs. Battery SOH at 97%.",
        status: "completed",
      }
    ];

    const { error: iErr } = await supabase.from("inspections").insert(initialInspections);
    if (iErr) {
      console.warn("Error inserting inspections:", iErr.message);
    } else {
      console.log(`Inserted ${initialInspections.length} inspection reports!`);
    }
  } else {
    console.log(`Inspections already exist (${inspCount} records).`);
  }

  console.log("\n=== 4. VERIFYING ALL RELATIONS & FINAL STATUS ===");
  const [
    { count: finalVehicles },
    { count: finalDealers },
    { count: finalInspections },
    { count: finalReviews }
  ] = await Promise.all([
    supabase.from("vehicles").select("*", { count: "exact", head: true }),
    supabase.from("dealers").select("*", { count: "exact", head: true }),
    supabase.from("inspections").select("*", { count: "exact", head: true }),
    supabase.from("reviews").select("*", { count: "exact", head: true }),
  ]);

  console.log(`Final Database Stats:
- Vehicles: ${finalVehicles}
- Dealers: ${finalDealers}
- Inspections: ${finalInspections}
- Reviews: ${finalReviews}
  `);
}

main().catch(console.error);
