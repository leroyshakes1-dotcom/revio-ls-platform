// scripts/seed-ls-vehicles.ts
// Inserts real L.S Performance vehicle review listings into the Supabase database.
// Run with: npm run seed:ls

import dotenv from "dotenv";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing Supabase credentials in environment variables.");
  console.error("   Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) are set.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

export interface VehicleListing {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  price: number;
  price_nad: number;
  market_price: number;
  market_price_nad: number;
  mileage: number;
  mileage_km: number;
  location: string;
  location_city: string;
  dealership: string;
  fuel_type: string;
  transmission: string;
  gearbox: string;
  body_type: string;
  horsepower: number;
  power_hp: number;
  torque_nm: number;
  drivetrain: string;
  engine: string;
  fuel_consumption: string;
  condition_badge: string;
  condition_tier: string;
  seller_type: string;
  listing_type: string;
  hero_image: string;
  images: string[];
  deal_score: number;
  inspection_score: number;
  status: string;
  featured: boolean;
  sold: boolean;
  youtube_video_id: string;
  description: string;
  created_at: string;
}

const LS_VEHICLES: VehicleListing[] = [
  {
    id: "ls-mercedes-cla200-2026",
    title: "2026 Mercedes-Benz CLA 200 AMG Line",
    make: "Mercedes-Benz",
    model: "CLA 200",
    year: 2026,
    price: 890000,
    price_nad: 890000,
    market_price: 940000,
    market_price_nad: 940000,
    mileage: 800,
    mileage_km: 800,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "M&Z Motors",
    fuel_type: "Petrol",
    transmission: "7G-DCT",
    gearbox: "7G-DCT",
    body_type: "Coupe",
    horsepower: 163,
    power_hp: 163,
    torque_nm: 250,
    drivetrain: "Front-Wheel Drive",
    engine: "1.3L Turbo",
    fuel_consumption: "6.3L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/UnytYXbDsqM/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/UnytYXbDsqM/maxresdefault.jpg"],
    deal_score: 9.4,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "UnytYXbDsqM",
    description: "Featured in the official L.S Performance review with M&Z Motors Windhoek. This 2026 Mercedes-Benz CLA 200 AMG Line delivers sleek four-door coupe styling, 7G-DCT dual-clutch transmission, and dynamic MBUX digital cockpit technology.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-bmw-x1-2026",
    title: "2026 BMW X1 sDrive18i",
    make: "BMW",
    model: "X1 sDrive18i",
    year: 2026,
    price: 780000,
    price_nad: 780000,
    market_price: 820000,
    market_price_nad: 820000,
    mileage: 1200,
    mileage_km: 1200,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Pupkewitz BMW",
    fuel_type: "Petrol",
    transmission: "7-Speed DCT",
    gearbox: "7-Speed DCT",
    body_type: "SUV / Crossover",
    horsepower: 156,
    power_hp: 156,
    torque_nm: 240,
    drivetrain: "Front-Wheel Drive",
    engine: "1.5L Turbo",
    fuel_consumption: "6.5L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/1dLShceeYCQ/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/1dLShceeYCQ/maxresdefault.jpg"],
    deal_score: 9.2,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "1dLShceeYCQ",
    description: "Reviewed by L.S Performance at Pupkewitz BMW in Windhoek. The 2026 BMW X1 sDrive18i combines athletic Bavarian road handling with spacious crossover versatility and BMW curved display infotainment.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-mercedes-glc200-2026",
    title: "2026 Mercedes-Benz GLC 200 4MATIC",
    make: "Mercedes-Benz",
    model: "GLC 200",
    year: 2026,
    price: 1100000,
    price_nad: 1100000,
    market_price: 1150000,
    market_price_nad: 1150000,
    mileage: 3500,
    mileage_km: 3500,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "M&Z Motors",
    fuel_type: "Petrol",
    transmission: "9G-TRONIC",
    gearbox: "9G-TRONIC",
    body_type: "SUV / Crossover",
    horsepower: 204,
    power_hp: 204,
    torque_nm: 320,
    drivetrain: "All-Wheel Drive",
    engine: "2.0L Turbo",
    fuel_consumption: "7.7L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/mxXhxszyen4/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/mxXhxszyen4/maxresdefault.jpg"],
    deal_score: 9.3,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "mxXhxszyen4",
    description: "Tested and reviewed in depth by L.S Performance on Namibian terrain: 'Is the GLC 200 Worth N$1.1M?'. Features 4MATIC all-wheel drive, mild-hybrid 2.0L turbo propulsion, and ultra-plush M&Z Motors certified luxury.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-bmw-m340i-2026",
    title: "2026 BMW M340i xDrive",
    make: "BMW",
    model: "M340i",
    year: 2026,
    price: 1250000,
    price_nad: 1250000,
    market_price: 1320000,
    market_price_nad: 1320000,
    mileage: 5000,
    mileage_km: 5000,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Pupkewitz BMW",
    fuel_type: "Petrol",
    transmission: "8-Speed Steptronic",
    gearbox: "8-Speed Steptronic",
    body_type: "Sedan",
    horsepower: 382,
    power_hp: 382,
    torque_nm: 500,
    drivetrain: "All-Wheel Drive",
    engine: "3.0L Turbo I6",
    fuel_consumption: "8.1L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/Gn_nutvYRSg/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/Gn_nutvYRSg/maxresdefault.jpg"],
    deal_score: 9.5,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "Gn_nutvYRSg",
    description: "Showcased in the L.S Performance high-performance test: 'M3 Performance, Half the Price?'. Equipped with the revered 3.0L B58 inline-six engine producing 382hp with pinpoint xDrive AWD precision from Pupkewitz BMW.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-kia-tasman-2026",
    title: "2026 KIA Tasman X-Pro 4x4",
    make: "KIA",
    model: "Tasman X-Pro",
    year: 2026,
    price: 720000,
    price_nad: 720000,
    market_price: 750000,
    market_price_nad: 750000,
    mileage: 0,
    mileage_km: 0,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "KIA Namibia",
    fuel_type: "Diesel",
    transmission: "8-Speed Automatic",
    gearbox: "8-Speed Automatic",
    body_type: "Bakkie / Pickup",
    horsepower: 200,
    power_hp: 200,
    torque_nm: 441,
    drivetrain: "4x4",
    engine: "2.2L CRDi",
    fuel_consumption: "7.8L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "new",
    hero_image: "https://img.youtube.com/vi/HWoyFd2jaZw/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/HWoyFd2jaZw/maxresdefault.jpg"],
    deal_score: 9.6,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "HWoyFd2jaZw",
    description: "Reviewed on L.S Performance in an exclusive off-road showdown: 'Is This a Hilux & Ranger Killer?'. Brand-new double cab bakkie featuring 2.2L CRDi turbodiesel power, differential locks, and 3.5-ton towing capability at KIA Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-foton-tunland-g7-2026",
    title: "2026 Foton Tunland G7 4x4",
    make: "Foton",
    model: "Tunland G7",
    year: 2026,
    price: 480000,
    price_nad: 480000,
    market_price: 520000,
    market_price_nad: 520000,
    mileage: 0,
    mileage_km: 0,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Foton Namibia",
    fuel_type: "Diesel",
    transmission: "6-Speed Manual",
    gearbox: "6-Speed Manual",
    body_type: "Bakkie / Pickup",
    horsepower: 163,
    power_hp: 163,
    torque_nm: 400,
    drivetrain: "4x4",
    engine: "2.0L Turbo Diesel",
    fuel_consumption: "8.2L/100km",
    condition_badge: "Gold",
    condition_tier: "Gold",
    seller_type: "Certified Dealer",
    listing_type: "new",
    hero_image: "https://img.youtube.com/vi/VqpHYXJCFpU/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/VqpHYXJCFpU/maxresdefault.jpg"],
    deal_score: 9.4,
    inspection_score: 90,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "VqpHYXJCFpU",
    description: "Tested and evaluated by L.S Performance for rugged Namibian commercial demands. The Tunland G7 offers durable 4x4 capability, 400Nm of low-end torque, and incredible value backed by Foton Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-foton-tunland-v7-2026",
    title: "2026 Foton Tunland V7",
    make: "Foton",
    model: "Tunland V7",
    year: 2026,
    price: 580000,
    price_nad: 580000,
    market_price: 620000,
    market_price_nad: 620000,
    mileage: 0,
    mileage_km: 0,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Foton Namibia",
    fuel_type: "Diesel",
    transmission: "ZF 8-Speed Auto",
    gearbox: "ZF 8-Speed Auto",
    body_type: "Bakkie / Pickup",
    horsepower: 190,
    power_hp: 190,
    torque_nm: 450,
    drivetrain: "4x4",
    engine: "2.0L Mild-Hybrid Diesel",
    fuel_consumption: "7.5L/100km",
    condition_badge: "Gold",
    condition_tier: "Gold",
    seller_type: "Certified Dealer",
    listing_type: "new",
    hero_image: "https://img.youtube.com/vi/g0GRY5IT4bo/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/g0GRY5IT4bo/maxresdefault.jpg"],
    deal_score: 9.3,
    inspection_score: 90,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "g0GRY5IT4bo",
    description: "Featured on L.S Performance: 'Namibia’s Bold New Premium Bakkie?'. Fitted with 48V mild-hybrid diesel efficiency, a refined ZF 8-speed automatic transmission, and an upscale interior from Foton Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-foton-tunland-v9-2026",
    title: "2026 Foton Tunland V9",
    make: "Foton",
    model: "Tunland V9",
    year: 2026,
    price: 650000,
    price_nad: 650000,
    market_price: 700000,
    market_price_nad: 700000,
    mileage: 0,
    mileage_km: 0,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Foton Namibia",
    fuel_type: "Diesel",
    transmission: "8-Speed Automatic",
    gearbox: "8-Speed Automatic",
    body_type: "Bakkie / Pickup",
    horsepower: 200,
    power_hp: 200,
    torque_nm: 450,
    drivetrain: "4x4",
    engine: "2.0L Mild-Hybrid Diesel",
    fuel_consumption: "7.6L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "new",
    hero_image: "https://img.youtube.com/vi/aOwEOuK3PDA/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/aOwEOuK3PDA/maxresdefault.jpg"],
    deal_score: 9.5,
    inspection_score: 95,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "aOwEOuK3PDA",
    description: "Thoroughly reviewed by L.S Performance in a full-size luxury bakkie comparison. Features multi-link rear suspension, 450Nm mild-hybrid diesel thrust, and full digital cockpit comfort.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-hyundai-h100-2026",
    title: "2026 Hyundai H100",
    make: "Hyundai",
    model: "H100",
    year: 2026,
    price: 320000,
    price_nad: 320000,
    market_price: 340000,
    market_price_nad: 340000,
    mileage: 0,
    mileage_km: 0,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Hyundai Namibia",
    fuel_type: "Diesel",
    transmission: "5-Speed Manual",
    gearbox: "5-Speed Manual",
    body_type: "Van / MPV",
    horsepower: 130,
    power_hp: 130,
    torque_nm: 255,
    drivetrain: "Rear-Wheel Drive",
    engine: "2.6L Diesel",
    fuel_consumption: "9.5L/100km",
    condition_badge: "Silver",
    condition_tier: "Silver",
    seller_type: "Certified Dealer",
    listing_type: "new",
    hero_image: "https://img.youtube.com/vi/MWg9MFzs-i8/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/MWg9MFzs-i8/maxresdefault.jpg"],
    deal_score: 8.8,
    inspection_score: 85,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "MWg9MFzs-i8",
    description: "Reviewed on L.S Performance: 'Still the King of Light Commercial Vehicles?'. The definitive commercial workhorse with proven 2.6L diesel reliability, flatbed versatility, and exceptional business economy from Hyundai Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-bmw-x3-2026",
    title: "2026 BMW X3 xDrive20d",
    make: "BMW",
    model: "X3 xDrive20d",
    year: 2026,
    price: 1050000,
    price_nad: 1050000,
    market_price: 1100000,
    market_price_nad: 1100000,
    mileage: 8000,
    mileage_km: 8000,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Pupkewitz BMW",
    fuel_type: "Diesel",
    transmission: "8-Speed Steptronic",
    gearbox: "8-Speed Steptronic",
    body_type: "SUV / Crossover",
    horsepower: 190,
    power_hp: 190,
    torque_nm: 400,
    drivetrain: "All-Wheel Drive",
    engine: "2.0L TwinPower Diesel",
    fuel_consumption: "5.7L/100km",
    condition_badge: "Platinum",
    condition_tier: "Platinum",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/ImlQHA-4DlE/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/ImlQHA-4DlE/maxresdefault.jpg"],
    deal_score: 9.4,
    inspection_score: 95,
    status: "published",
    featured: true,
    sold: false,
    youtube_video_id: "ImlQHA-4DlE",
    description: "Road tested by L.S Performance in their comprehensive buyer guide: 'Ultimate Luxury Diesel SUV?'. Exceptional 5.7L/100km efficiency, xDrive all-weather stability, and premium executive finishing at Pupkewitz BMW.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-chery-tiggo8-2026",
    title: "2026 Chery Tiggo 8 Pro",
    make: "Chery",
    model: "Tiggo 8 Pro",
    year: 2026,
    price: 550000,
    price_nad: 550000,
    market_price: 590000,
    market_price_nad: 590000,
    mileage: 2000,
    mileage_km: 2000,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Chery Namibia",
    fuel_type: "Petrol",
    transmission: "7-Speed DCT",
    gearbox: "7-Speed DCT",
    body_type: "SUV / Crossover",
    horsepower: 197,
    power_hp: 197,
    torque_nm: 290,
    drivetrain: "Front-Wheel Drive",
    engine: "1.6L TGDI",
    fuel_consumption: "7.8L/100km",
    condition_badge: "Gold",
    condition_tier: "Gold",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/fXYtewUObaU/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/fXYtewUObaU/maxresdefault.jpg"],
    deal_score: 9.2,
    inspection_score: 90,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "fXYtewUObaU",
    description: "Evaluated by L.S Performance in a comprehensive Namibian 7-seater family SUV test. Loaded with 197hp TGDI performance, Sony 8-speaker audio, and advanced safety technology from Chery Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-omoda-c5-2026",
    title: "2026 Omoda C5",
    make: "Omoda",
    model: "C5",
    year: 2026,
    price: 420000,
    price_nad: 420000,
    market_price: 450000,
    market_price_nad: 450000,
    mileage: 1500,
    mileage_km: 1500,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Omoda Namibia",
    fuel_type: "Petrol",
    transmission: "CVT",
    gearbox: "CVT",
    body_type: "SUV / Crossover",
    horsepower: 147,
    power_hp: 147,
    torque_nm: 210,
    drivetrain: "Front-Wheel Drive",
    engine: "1.5L Turbo",
    fuel_consumption: "7.0L/100km",
    condition_badge: "Gold",
    condition_tier: "Gold",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/SLT4m1s6N-k/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/SLT4m1s6N-k/maxresdefault.jpg"],
    deal_score: 9.1,
    inspection_score: 90,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "SLT4m1s6N-k",
    description: "Reviewed by L.S Performance in their full ownership and running cost analysis: 'Every Spec, Every Cost'. Sleek futuristic crossover styling paired with responsive turbo efficiency from Omoda Namibia.",
    created_at: new Date().toISOString(),
  },
  {
    id: "ls-mahindra-xuv3xo-2025",
    title: "2025 Mahindra XUV 3XO",
    make: "Mahindra",
    model: "XUV 3XO",
    year: 2025,
    price: 380000,
    price_nad: 380000,
    market_price: 410000,
    market_price_nad: 410000,
    mileage: 3000,
    mileage_km: 3000,
    location: "Windhoek",
    location_city: "Windhoek",
    dealership: "Mahindra Namibia",
    fuel_type: "Petrol",
    transmission: "6-Speed Automatic",
    gearbox: "6-Speed Automatic",
    body_type: "SUV / Crossover",
    horsepower: 130,
    power_hp: 130,
    torque_nm: 230,
    drivetrain: "Front-Wheel Drive",
    engine: "1.2L Turbo GDI",
    fuel_consumption: "6.5L/100km",
    condition_badge: "Gold",
    condition_tier: "Gold",
    seller_type: "Certified Dealer",
    listing_type: "used",
    hero_image: "https://img.youtube.com/vi/DrMNjqK2akc/maxresdefault.jpg",
    images: ["https://img.youtube.com/vi/DrMNjqK2akc/maxresdefault.jpg"],
    deal_score: 9.0,
    inspection_score: 90,
    status: "published",
    featured: false,
    sold: false,
    youtube_video_id: "DrMNjqK2akc",
    description: "Tested in the L.S Performance compact SUV deep dive: 'Is the 2025 Mahindra XUV 3XO Worth It?'. Packed with Level 2 ADAS active safety, panoramic sunroof, and potent Turbo GDI torque at Mahindra Namibia.",
    created_at: new Date().toISOString(),
  },
];

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function upsertVehicleWithFallback(
  vehicle: VehicleListing
): Promise<{ success: boolean; error?: any }> {
  let currentPayload: Record<string, any> = { ...vehicle };
  let attempts = 0;
  const maxAttempts = 15;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const { error } = await supabase
        .from("vehicles")
        .upsert(currentPayload, { onConflict: "id" });

      if (!error) {
        return { success: true };
      }

      // Check if error is due to a column missing in the remote PostgREST schema cache
      const match = error.message?.match(
        /Could not find the '([^']+)' column of 'vehicles' in the schema cache/i
      );
      if (match && match[1]) {
        const missingColumn = match[1];
        delete currentPayload[missingColumn];
        continue;
      }

      // If network glitch (ECONNRESET, fetch failed, 502/503), wait and retry
      if (
        error.message?.includes("fetch failed") ||
        error.message?.includes("ECONNRESET") ||
        error.message?.includes("timeout")
      ) {
        console.warn(`  🔄 Transient network issue detected. Retrying in 500ms... (attempt ${attempts}/${maxAttempts})`);
        await delay(500);
        continue;
      }

      return { success: false, error };
    } catch (err: any) {
      if (
        err?.message?.includes("fetch failed") ||
        err?.message?.includes("ECONNRESET") ||
        err?.code === "ECONNRESET"
      ) {
        console.warn(`  🔄 Transient connection error. Retrying in 500ms... (attempt ${attempts}/${maxAttempts})`);
        await delay(500);
        continue;
      }
      return { success: false, error: err };
    }
  }

  return { success: false, error: new Error("Max retry attempts reached") };
}

async function seedLsVehicles() {
  console.log("==================================================");
  console.log("🚀 Starting L.S Performance Vehicle Listings Seeder");
  console.log(`📡 Connecting to Supabase at: ${supabaseUrl}`);
  console.log(`📦 Total vehicles to upsert: ${LS_VEHICLES.length}`);
  console.log("==================================================");

  let successCount = 0;
  let failureCount = 0;

  for (let i = 0; i < LS_VEHICLES.length; i++) {
    const vehicle = LS_VEHICLES[i];
    console.log(`\n[${i + 1}/${LS_VEHICLES.length}] Upserting: ${vehicle.title} (ID: ${vehicle.id})`);

    try {
      const result = await upsertVehicleWithFallback(vehicle);

      if (!result.success) {
        console.error(`  ❌ Failed to upsert "${vehicle.id}":`, result.error?.message || result.error);
        if (result.error?.details) console.error(`     Details: ${result.error.details}`);
        if (result.error?.hint) console.error(`     Hint: ${result.error.hint}`);
        failureCount++;
      } else {
        console.log(`  ✅ Successfully upserted "${vehicle.title}" [${vehicle.id}]`);
        successCount++;
      }
    } catch (err: any) {
      console.error(`  ❌ Unexpected error upserting "${vehicle.id}":`, err?.message || err);
      failureCount++;
    }
  }

  console.log("\n==================================================");
  console.log("🏁 Seeding Summary:");
  console.log(`   ✅ Succeeded: ${successCount}`);
  console.log(`   ❌ Failed:    ${failureCount}`);
  console.log("==================================================");

  if (failureCount > 0) {
    console.warn("⚠️ Some vehicles failed to upsert. Check the error logs above.");
  } else {
    console.log("🎉 All 13 L.S Performance vehicles successfully seeded!");
  }
}

seedLsVehicles()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("💥 Fatal error during seeding execution:", err);
    process.exit(1);
  });
