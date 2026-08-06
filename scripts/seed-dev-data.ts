// scripts/seed-dev-data.ts
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seed() {
  console.log("🌱 Starting Revio Enterprise Supabase Seeding...");

  // 1. Seed Dealers
  const dealers = [
    {
      company_name: "Indongo Toyota Windhoek",
      slug: "indongo-toyota-windhoek",
      contact_name: "Johan Steenkamp",
      phone: "+264 61 237 100",
      email: "sales@indongotoyota.com.na",
      city: "Windhoek",
      verified: true,
    },
    {
      company_name: "Pupkewitz Auto Swakopmund",
      slug: "pupkewitz-auto-swakopmund",
      contact_name: "Klaus Von Bach",
      phone: "+264 64 402 1100",
      email: "info@pupkewitzauto.com.na",
      city: "Swakopmund",
      verified: true,
    },
    {
      company_name: "M&Z Motors Mercedes-Benz",
      slug: "mz-motors-mercedes",
      contact_name: "Dieter Muller",
      phone: "+264 61 280 5500",
      email: "sales@mzmotors.com.na",
      city: "Windhoek",
      verified: true,
    },
  ];

  for (const dealer of dealers) {
    await supabase.from("dealers").upsert([dealer], { onConflict: "slug" });
  }
  console.log("✅ Dealers Seeded.");

  // 2. Seed Vehicles
  const vehicles = [
    {
      id: "veh-1",
      title: "2024 Toyota Hilux 2.8 GD-6 GR-Sport 4x4 Auto",
      make: "Toyota",
      model: "Hilux",
      variant: "GR-Sport",
      year: 2024,
      price_nad: 895000,
      market_price_nad: 940000,
      mileage_km: 12500,
      power_hp: 221,
      gearbox: "Automatic",
      fuel_type: "Diesel",
      body_type: "Bakkie",
      color: "Attitude Black",
      vin: "AHTCB3CD509123456",
      condition_tier: "Platinum",
      deal_score: 9.4,
      location_city: "Windhoek",
      dealership: "Indongo Toyota Windhoek",
      description: "Mint condition Toyota Hilux GR-Sport with full service history at Indongo Toyota.",
      hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      featured: true,
      status: "published",
    },
    {
      id: "veh-2",
      title: "2023 Ford Ranger 3.0 V6 EcoBoost Raptor 4WD",
      make: "Ford",
      model: "Ranger Raptor",
      variant: "V6 EcoBoost",
      year: 2023,
      price_nad: 1085000,
      market_price_nad: 1150000,
      mileage_km: 18400,
      power_hp: 392,
      gearbox: "Automatic",
      fuel_type: "Petrol",
      body_type: "Bakkie",
      color: "Code Orange",
      vin: "MNBXXMAJ2P1987654",
      condition_tier: "Platinum",
      deal_score: 9.6,
      location_city: "Swakopmund",
      dealership: "Pupkewitz Auto Swakopmund",
      description: "High-octane twin-turbo V6 Raptor equipped with FOX Live Valve suspension.",
      hero_image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
      featured: true,
      status: "published",
    },
    {
      id: "veh-3",
      title: "2022 Porsche 911 GT3 RS (992)",
      make: "Porsche",
      model: "911 GT3 RS",
      variant: "992 RS",
      year: 2022,
      price_nad: 4950000,
      market_price_nad: 5200000,
      mileage_km: 4200,
      power_hp: 525,
      gearbox: "Automatic",
      fuel_type: "Petrol",
      body_type: "Coupe",
      color: "White / Red Aero",
      vin: "WP0ZZZ99ZNS293812",
      condition_tier: "Platinum",
      deal_score: 9.8,
      location_city: "Windhoek",
      dealership: "L.S Performance Exotics Windhoek",
      description: "9,000 RPM track legend. Carbon Weissach Package with ceramic composite brakes.",
      hero_image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=80",
      featured: true,
      status: "published",
    },
  ];

  for (const vehicle of vehicles) {
    await supabase.from("vehicles").upsert([vehicle], { onConflict: "id" });
  }
  console.log("✅ Vehicles Seeded.");

  console.log("🎉 Revio Seeding Complete!");
}

seed().catch(console.error);
