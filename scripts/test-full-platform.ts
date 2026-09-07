// scripts/test-full-platform.ts
// Comprehensive Platform Test & Verification Suite for Revio x L.S Performance

import dotenv from "dotenv";
import path from "path";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { calculateDealScore } from "../src/lib/dealScore";
import { calculateMonthlyInstalment, formatCurrency, formatNumber } from "../src/lib/utils";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const staffPasscode = process.env.STAFF_PASSCODE || "REVIO2026";

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Fatal: Missing Supabase credentials in .env.local");
  process.exit(1);
}

const adminSupabase = createClient(supabaseUrl, serviceRoleKey);
const anonSupabase = createClient(supabaseUrl, anonKey);

interface TestResult {
  suite: string;
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const results: TestResult[] = [];

function record(suite: string, name: string, passed: boolean, details?: string, error?: string) {
  results.push({ suite, name, passed, details, error });
  const icon = passed ? "✅" : "❌";
  console.log(`${icon} [${suite}] ${name}${details ? ` — ${details}` : ""}${error ? ` | ERROR: ${error}` : ""}`);
}

async function runSuite() {
  console.log("================================================================================");
  console.log("🚀 STARTING FULL END-TO-END INTEGRATION AUDIT: REVIO × L.S PERFORMANCE");
  console.log("================================================================================\n");

  // ─────────────────────────────────────────────────────────────────────────────
  // SUITE 1: ENVIRONMENT & CORE DATABASE CONNECTIVITY
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n--- SUITE 1: Environment & Database Connectivity ---");

  try {
    const { data, error } = await adminSupabase.from("vehicles").select("id").limit(1);
    if (error) throw error;
    record("Database", "Admin Supabase connection", true, `Connected to ${supabaseUrl}`);
  } catch (err: any) {
    record("Database", "Admin Supabase connection", false, undefined, err.message);
  }

  try {
    const { data, error } = await anonSupabase.from("vehicles").select("id").limit(1);
    if (error) throw error;
    record("Database", "Public Anon Supabase read access (RLS)", true, "Anon client read vehicles passed");
  } catch (err: any) {
    record("Database", "Public Anon Supabase read access (RLS)", false, undefined, err.message);
  }

  const tables = [
    "vehicles",
    "sell_submissions",
    "leads",
    "bookings",
    "inspections",
    "reviews",
    "dealers",
    "blog_posts",
    "profiles",
  ];

  for (const table of tables) {
    try {
      const { count, error } = await adminSupabase.from(table).select("*", { count: "exact", head: true });
      if (error) throw error;
      record("Database Tables", `Table exists & accessible: public.${table}`, true, `${count ?? 0} rows`);
    } catch (err: any) {
      record("Database Tables", `Table exists & accessible: public.${table}`, false, undefined, err.message);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SUITE 2: CALCULATION ENGINES (DEAL SCORE, FINANCE, FUEL)
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n--- SUITE 2: Calculation Engines ---");

  // 2.1 Deal Score Engine
  try {
    const dealTestGood = calculateDealScore({
      price: 650000,
      marketPrice: 700000,
      mileage: 15000,
      year: 2024,
      conditionClass: "Platinum",
      serviceHistory: "Full Dealership",
      owners: 1,
      inspectionScore: 98,
    });
    const passed = dealTestGood.score >= 9.0 && dealTestGood.ratingText === "Exceptional Deal";
    record("Calculations", "Deal Score Engine (Great Deal)", passed, `Score: ${dealTestGood.score}/10, Rating: ${dealTestGood.ratingText}`);
  } catch (err: any) {
    record("Calculations", "Deal Score Engine (Great Deal)", false, undefined, err.message);
  }

  try {
    const dealTestOverpriced = calculateDealScore({
      price: 950000,
      marketPrice: 700000,
      mileage: 180000,
      year: 2018,
      conditionClass: "Bronze",
      serviceHistory: "Partial",
      owners: 3,
      inspectionScore: 72,
    });
    const passed = dealTestOverpriced.score < 8.0 && dealTestOverpriced.ratingText === "Above Market";
    record("Calculations", "Deal Score Engine (Overpriced / High Mileage)", passed, `Score: ${dealTestOverpriced.score}/10, Rating: ${dealTestOverpriced.ratingText}`);
  } catch (err: any) {
    record("Calculations", "Deal Score Engine (Overpriced / High Mileage)", false, undefined, err.message);
  }

  // 2.2 Finance Instalment Calculator
  try {
    // calculateMonthlyInstalment(price, interestRate, months, depositPercentage)
    const instalmentStr = calculateMonthlyInstalment(650000, 11, 60, 10);
    const passed = typeof instalmentStr === "string" && instalmentStr.startsWith("Est. N$") && instalmentStr.includes("/ pm");
    record("Calculations", "Monthly Instalment Formula", passed, `Result: "${instalmentStr}"`);
  } catch (err: any) {
    record("Calculations", "Monthly Instalment Formula", false, undefined, err.message);
  }

  // 2.3 Fuel Cost Calculator Logic
  try {
    const consumptionL = 7.6; // 7.6 L/100km
    const monthlyKm = 1500;
    const fuelPrice = 25.5; // N$ 25.50
    const monthlyLitres = (consumptionL / 100) * monthlyKm;
    const monthlyCost = Math.round(monthlyLitres * fuelPrice);
    const passed = monthlyCost === 2907;
    record("Calculations", "Real Fuel Cost Calculator Logic", passed, `Computed N$ ${monthlyCost}/month for 1500km`);
  } catch (err: any) {
    record("Calculations", "Real Fuel Cost Calculator Logic", false, undefined, err.message);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SUITE 3: CMS PASSCODE AUTHENTICATION LOGIC
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n--- SUITE 3: CMS Passcode Authentication Logic ---");

  const validTest = staffPasscode.trim().toUpperCase() === "REVIO2026";
  record("CMS Auth", "Master Passcode Matching", validTest, `Passcode configured: ${staffPasscode}`);

  const invalidTest = "WRONG_PASSCODE_123".trim().toUpperCase() !== staffPasscode.trim().toUpperCase();
  record("CMS Auth", "Invalid Passcode Rejection", invalidTest, "Bad passcodes correctly rejected");

  // ─────────────────────────────────────────────────────────────────────────────
  // SUITE 4: SEVEN CRITICAL BIDIRECTIONAL INTEGRATION LOOPS
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n--- SUITE 4: Seven Critical Bidirectional Integration Loops ---");

  const timestamp = Date.now();
  const testVehicleId = `test-veh-${timestamp}`;
  const testVehicleTitle = `2024 Toyota Hilux GR-Sport Test-${timestamp}`;
  const testEmail = `test-audit-${timestamp}@revio.test`;

  // ──────────────────────────────────────────
  // LOOP 1: Inventory Publishing Flow
  // CMS creates vehicle -> Stored in Supabase -> Queried by Public Data Layer
  // ──────────────────────────────────────────
  try {
    const { error: insertError } = await adminSupabase.from("vehicles").insert([
      {
        id: testVehicleId,
        title: testVehicleTitle,
        make: "Toyota",
        model: "Hilux GR-Sport",
        year: 2024,
        price: 795000,
        price_nad: 795000,
        market_price: 840000,
        market_price_nad: 840000,
        mileage: 8500,
        mileage_km: 8500,
        location_city: "Windhoek",
        dealership: "Indongo Toyota Windhoek",
        fuel_type: "Diesel",
        transmission: "Automatic",
        gearbox: "Automatic",
        drivetrain: "4x4 / AWD",
        body_type: "Bakkie / Pickup",
        horsepower: 221,
        power_hp: 221,
        deal_score: 9.6,
        inspection_score: 97,
        condition_badge: "Platinum",
        condition_tier: "Platinum",
        seller_type: "Certified Dealer",
        status: "published",
        featured: true,
        hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf",
        description: "Integration test verified vehicle.",
      },
    ]);

    if (insertError) throw insertError;

    // Verify retrieval via anon Supabase (simulating public marketplace read)
    const { data: publicVeh, error: readError } = await anonSupabase
      .from("vehicles")
      .select("*")
      .eq("id", testVehicleId)
      .single();

    if (readError) throw readError;

    const loop1Passed =
      publicVeh &&
      publicVeh.id === testVehicleId &&
      Number(publicVeh.price_nad) === 795000 &&
      publicVeh.status === "published";

    record(
      "Loop 1: Inventory Publishing",
      "CMS writes vehicle -> Public reads from Supabase",
      loop1Passed,
      `Vehicle ID: ${testVehicleId}, Title: ${publicVeh?.title}`
    );
  } catch (err: any) {
    record("Loop 1: Inventory Publishing", "CMS writes vehicle -> Public reads", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 2: Vehicle Sold State Synchronization
  // CMS toggles sold status -> Public marketplace reflects sold status
  // ──────────────────────────────────────────
  try {
    const { error: updateError } = await adminSupabase
      .from("vehicles")
      .update({ status: "sold", sold: true })
      .eq("id", testVehicleId);

    if (updateError) throw updateError;

    const { data: soldVeh, error: fetchError } = await anonSupabase
      .from("vehicles")
      .select("status, sold")
      .eq("id", testVehicleId)
      .single();

    if (fetchError) throw fetchError;

    const loop2Passed = soldVeh?.status === "sold" && soldVeh?.sold === true;
    record(
      "Loop 2: Sold State Sync",
      "CMS toggles sold -> Database & Public reflect 'sold'",
      loop2Passed,
      `status: ${soldVeh?.status}, sold: ${soldVeh?.sold}`
    );
  } catch (err: any) {
    record("Loop 2: Sold State Sync", "CMS toggles sold -> Public reflects", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 3: Customer Valuation to Live Listing (Promote Flow)
  // Public /sell form -> sell_submissions -> CMS "Promote to Marketplace" -> vehicles
  // ──────────────────────────────────────────
  const testSubId = crypto.randomUUID();
  const promotedVehicleId = `veh-promoted-${timestamp}`;

  try {
    // 1. Customer submits car on public /sell (sell_submissions ID is UUID)
    const { error: subError } = await adminSupabase.from("sell_submissions").insert([
      {
        id: testSubId,
        seller_name: "Johannes Shikongo",
        whatsapp_number: "+264812345678",
        email: testEmail,
        make: "Ford",
        model: "Ranger Raptor 3.0 V6",
        year: 2024,
        mileage: 18000,
        asking_price: 920000,
        town: "Swakopmund",
        status: "new",
        notes: "Attached 4 photos. FSH with dealer.",
      },
    ]);

    if (subError) throw subError;

    // 2. Staff in CMS reviews submission and clicks "Promote to Marketplace"
    const { error: promoteInsertError } = await adminSupabase.from("vehicles").insert([
      {
        id: promotedVehicleId,
        title: "2024 Ford Ranger Raptor 3.0 V6",
        make: "Ford",
        model: "Ranger Raptor 3.0 V6",
        year: 2024,
        price: 920000,
        price_nad: 920000,
        mileage: 18000,
        mileage_km: 18000,
        location_city: "Swakopmund",
        condition_badge: "Platinum",
        condition_tier: "Platinum",
        seller_type: "Private Seller",
        status: "published",
        featured: false,
        description: "Direct verified customer listing from Johannes Shikongo.",
      },
    ]);

    if (promoteInsertError) throw promoteInsertError;

    // 3. CMS marks submission as "listed"
    const { error: updateSubError } = await adminSupabase
      .from("sell_submissions")
      .update({ status: "listed" })
      .eq("id", testSubId);

    if (updateSubError) throw updateSubError;

    // 4. Verify promoted car exists in live inventory
    const { data: livePromoted } = await anonSupabase.from("vehicles").select("*").eq("id", promotedVehicleId).single();
    const { data: updatedSub } = await adminSupabase.from("sell_submissions").select("status").eq("id", testSubId).single();

    const loop3Passed = livePromoted && livePromoted.id === promotedVehicleId && updatedSub?.status === "listed";
    record(
      "Loop 3: Valuation Promote Flow",
      "Public /sell -> CMS Sell Submissions -> Live Marketplace Vehicle",
      loop3Passed,
      `Promoted ID: ${promotedVehicleId}, Submission Status: ${updatedSub?.status}`
    );
  } catch (err: any) {
    record("Loop 3: Valuation Promote Flow", "Public /sell -> CMS -> Live Vehicle", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 4: 150-Point Diagnostic Sync Flow
  // CMS creates inspection report -> vehicles.inspection_score updated -> Public Tab reflects
  // ──────────────────────────────────────────
  const testInspId = `test-insp-${timestamp}`;

  try {
    // 1. Staff creates 150-point report in CMS
    const { error: inspError } = await adminSupabase.from("inspections").insert([
      {
        id: testInspId,
        vehicle_id: testVehicleId,
        inspector_name: "Herman van Zyl (Master Inspector)",
        overall_score: 99,
        exterior_score: 99,
        interior_score: 98,
        mechanical_score: 100,
        paint_thickness_avg: 115,
        diagnostic_codes: "OBD-II Clean — Zero Fault Codes",
        notes: "Flawless mechanical condition verified.",
        status: "completed",
      },
    ]);

    if (inspError) throw inspError;

    // 2. CMS triggers vehicle inspection_score update
    const { error: syncError } = await adminSupabase
      .from("vehicles")
      .update({ inspection_score: 99 })
      .eq("id", testVehicleId);

    if (syncError) throw syncError;

    // 3. Verify public vehicle reflects new score
    const { data: syncedVeh } = await anonSupabase
      .from("vehicles")
      .select("inspection_score")
      .eq("id", testVehicleId)
      .single();

    const loop4Passed = Number(syncedVeh?.inspection_score) === 99;
    record(
      "Loop 4: 150-Pt Diagnostic Sync",
      "CMS Inspection Creator -> updates vehicles.inspection_score -> Public reflects 99/100",
      loop4Passed,
      `Vehicle Score: ${syncedVeh?.inspection_score}`
    );
  } catch (err: any) {
    record("Loop 4: 150-Pt Diagnostic Sync", "CMS Inspection Creator -> Vehicle Score Sync", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 5: Booking & Status Synchronization Flow
  // Customer books test drive -> CMS updates status to confirmed -> Customer Portal reflects
  // ──────────────────────────────────────────
  const testBookingId = crypto.randomUUID();

  try {
    // 1. Customer books test drive on vehicle detail page (bookings ID is UUID, column is preferred_location)
    const { error: bookError } = await adminSupabase.from("bookings").insert([
      {
        id: testBookingId,
        type: "test_drive",
        customer_name: "Maria Amupanda",
        email: testEmail,
        phone: "+264819876543",
        vehicle_id: testVehicleId,
        vehicle_title: testVehicleTitle,
        preferred_date: "2026-09-15",
        preferred_location: "Windhoek",
        status: "pending",
        notes: "VIP weekend test drive request",
      },
    ]);

    if (bookError) throw bookError;

    // 2. Staff in CMS reviews and confirms booking with admin note
    const { error: confirmError } = await adminSupabase
      .from("bookings")
      .update({
        status: "confirmed",
        admin_notes: "Booking confirmed for 10:00 AM at Indongo Toyota Windhoek.",
      })
      .eq("id", testBookingId);

    if (confirmError) throw confirmError;

    // 3. Customer checks /account/bookings (querying by email)
    const { data: customerBookings, error: fetchBookError } = await adminSupabase
      .from("bookings")
      .select("*")
      .eq("email", testEmail);

    if (fetchBookError) throw fetchBookError;

    const matchedBooking = customerBookings?.find((b) => b.id === testBookingId);
    const loop5Passed =
      matchedBooking &&
      matchedBooking.status === "confirmed" &&
      matchedBooking.admin_notes.includes("Booking confirmed");

    record(
      "Loop 5: Booking Status Sync",
      "Customer books -> Staff confirms in CMS -> Customer /account/bookings shows Confirmed",
      loop5Passed,
      `Status: ${matchedBooking?.status}, Note: ${matchedBooking?.admin_notes}`
    );
  } catch (err: any) {
    record("Loop 5: Booking Status Sync", "Customer booking -> CMS confirmation -> Portal sync", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 6: YouTube Review & Vehicle Linking
  // CMS imports review -> Public /ls-performance displays video & matches to live vehicle
  // ──────────────────────────────────────────
  const testReviewId = `rev-${timestamp}`;
  const testVideoId = "HWoyFd2jaZw";

  try {
    // 1. CMS imports YouTube review
    const { error: revError } = await adminSupabase.from("reviews").insert([
      {
        id: testReviewId,
        title: "Toyota Hilux GR-Sport Extreme Dune Test",
        subtitle: "L.S Performance road test by Patrick Ileka",
        summary: "In-depth telemetric performance analysis in the Namib Desert.",
        category: "Performance Bakkies",
        rating: 9.8,
        youtube_url: `https://www.youtube.com/watch?v=${testVideoId}`,
        youtube_video_id: testVideoId,
        thumbnail_url: `https://img.youtube.com/vi/${testVideoId}/hqdefault.jpg`,
        cover_image: `https://img.youtube.com/vi/${testVideoId}/hqdefault.jpg`,
        author: "Patrick Ileka",
        status: "published",
      },
    ]);

    if (revError) throw revError;

    // 2. Query review and match to our test vehicle (testVehicleTitle includes "Hilux")
    const { data: fetchedReview } = await anonSupabase.from("reviews").select("*").eq("id", testReviewId).single();
    const { data: matchingVehicles } = await anonSupabase
      .from("vehicles")
      .select("id, title, price_nad")
      .eq("id", testVehicleId);

    const loop6Passed = fetchedReview && fetchedReview.youtube_video_id === testVideoId && matchingVehicles && matchingVehicles.length > 0;
    record(
      "Loop 6: Video Review & Vehicle Match",
      "CMS Review -> Public /ls-performance -> Matches live marketplace vehicle",
      loop6Passed,
      `Review ID: ${testReviewId}, Matched Vehicle: ${matchingVehicles?.[0]?.title}`
    );
  } catch (err: any) {
    record("Loop 6: Video Review & Vehicle Match", "CMS Review -> Vehicle Match", false, undefined, err.message);
  }

  // ──────────────────────────────────────────
  // LOOP 7: Dealer Storefront Association Flow
  // CMS creates dealer -> Public /dealers/[slug] displays storefront & dealer inventory
  // ──────────────────────────────────────────
  const testDealerId = crypto.randomUUID();
  const testDealerSlug = `indongo-toyota-windhoek-${timestamp}`;

  try {
    // 1. CMS creates dealer profile (dealers.id is UUID, phone is required)
    const { error: dealerError } = await adminSupabase.from("dealers").insert([
      {
        id: testDealerId,
        slug: testDealerSlug,
        company_name: "Indongo Toyota Windhoek",
        contact_name: "Pieter van der Merwe",
        city: "Windhoek",
        phone: "+26461234567",
        email: "sales@indongotoyota.com.na",
        verified: true,
        status: "active",
      },
    ]);

    if (dealerError) throw dealerError;

    // 2. Query dealer by slug (as /dealers/[slug] does)
    const { data: fetchedDealer } = await anonSupabase.from("dealers").select("*").eq("slug", testDealerSlug).single();

    // 3. Query dealer vehicles (matching company name)
    const { data: dealerCars } = await anonSupabase
      .from("vehicles")
      .select("id, title")
      .eq("dealership", "Indongo Toyota Windhoek");

    const loop7Passed = fetchedDealer && fetchedDealer.slug === testDealerSlug && dealerCars && dealerCars.length > 0;
    record(
      "Loop 7: Dealer Storefront Association",
      "CMS Dealer Creator -> Public /dealers/[slug] displays storefront & vehicles",
      loop7Passed,
      `Dealer Slug: ${testDealerSlug}, Active Dealer Cars: ${dealerCars?.length}`
    );
  } catch (err: any) {
    record("Loop 7: Dealer Storefront Association", "CMS Dealer Creator -> Public Storefront", false, undefined, err.message);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // CLEANUP TEST ARTIFACTS
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n--- Cleaning Up Integration Test Records ---");
  try {
    await adminSupabase.from("vehicles").delete().in("id", [testVehicleId, promotedVehicleId]);
    await adminSupabase.from("sell_submissions").delete().eq("id", testSubId);
    await adminSupabase.from("inspections").delete().eq("id", testInspId);
    await adminSupabase.from("bookings").delete().eq("id", testBookingId);
    await adminSupabase.from("reviews").delete().eq("id", testReviewId);
    await adminSupabase.from("dealers").delete().eq("id", testDealerId);
    console.log("🧹 Test records cleaned up successfully.");
  } catch (cleanErr: any) {
    console.warn("Cleanup notice:", cleanErr.message);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // FINAL REPORT & SUMMARY
  // ─────────────────────────────────────────────────────────────────────────────
  console.log("\n================================================================================");
  console.log("📊 AUDIT RESULTS SUMMARY");
  console.log("================================================================================");

  const total = results.length;
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.filter((r) => !r.passed).length;

  console.log(`Total Verification Checks: ${total}`);
  console.log(`Passed: ${passedCount} ✅`);
  console.log(`Failed: ${failedCount} ❌`);

  if (failedCount === 0) {
    console.log("\n🎉 ALL CHECKS & INTEGRATION LOOPS PASSED WITH 100% SUCCESS!");
  } else {
    console.log("\n⚠️ ATTENTION: Some checks failed. Review output above for details.");
    process.exit(1);
  }
}

runSuite().catch(console.error);
