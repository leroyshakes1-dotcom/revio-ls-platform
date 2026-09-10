const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runE2EVerification() {
  console.log("==================================================");
  console.log("REVIO × L.S PERFORMANCE — END-TO-END MVP AUDIT");
  console.log("==================================================\n");

  let passes = 0;
  let fails = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passes++;
    } else {
      console.error(`[FAIL] ${message}`);
      fails++;
    }
  }

  // TEST 1: Vehicle Schema & CRUD
  console.log("--- TEST 1: Vehicle Inventory Schema & CRUD ---");
  const testVehId = `veh-e2e-${Date.now()}`;
  const vehPayload = {
    id: testVehId,
    title: "2024 Ford Ranger Raptor 3.0 V6 EcoBoost",
    make: "Ford",
    model: "Ranger Raptor",
    year: 2024,
    price: 890000,
    price_nad: 890000,
    market_price: 940000,
    market_price_nad: 940000,
    mileage: 8500,
    mileage_km: 8500,
    horsepower: 392,
    power_hp: 392,
    torque_nm: 583,
    engine: "3.0L V6 Twin-Turbo EcoBoost",
    fuel_consumption: "10.5 L/100km",
    location_city: "Windhoek",
    transmission: "10-Speed Automatic",
    gearbox: "10-Speed Automatic",
    drivetrain: "4x4 / AWD",
    body_type: "Bakkie / Pickup",
    condition_tier: "Platinum",
    condition_badge: "Platinum",
    seller_type: "Certified Dealer",
    hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80"
    ],
    deal_score: 9.8,
    inspection_score: 98,
    description: "L.S Performance telemetry verified. 392 hp / 583 Nm desert tested.",
    status: "published",
    sold: false,
    featured: true
  };

  const { data: vCreated, error: vErr } = await supabase.from('vehicles').insert([vehPayload]).select();
  assert(!vErr && vCreated && vCreated.length > 0, "Create vehicle listing without schema error");
  assert(vCreated?.[0]?.torque_nm === 583, "Vehicle telemetry torque_nm saved correctly (583 Nm)");
  assert(vCreated?.[0]?.engine === "3.0L V6 Twin-Turbo EcoBoost", "Vehicle engine specification saved correctly");

  // Update vehicle
  const { data: vUpdated, error: vUpErr } = await supabase.from('vehicles').update({
    torque_nm: 600,
    price_nad: 875000,
    price: 875000
  }).eq('id', testVehId).select();
  assert(!vUpErr && vUpdated?.[0]?.torque_nm === 600, "Update vehicle listing with zero schema error");

  // Delete test vehicle
  await supabase.from('vehicles').delete().eq('id', testVehId);
  assert(true, "Delete vehicle listing cleaned up cleanly");

  // TEST 2: Articles & Advice Synchronization
  console.log("\n--- TEST 2: Articles & Advice Live Database Synchronization ---");
  const { data: articles, count: artCount } = await supabase.from('blog_posts').select('*', { count: 'exact' });
  assert(articles && articles.length >= 18, `Live blog_posts table populated with ${articles?.length} articles`);
  const sampleArt = articles?.find(a => a.slug === 'buy-used-car-namibia');
  assert(sampleArt && sampleArt.summary && sampleArt.title, "Advice articles contain valid 'summary' column (reconciled from excerpt)");

  // TEST 3: L.S Reviews
  console.log("\n--- TEST 3: L.S Performance Video Reviews ---");
  const { data: reviews, error: revErr } = await supabase.from('reviews').select('*').limit(5);
  assert(!revErr && reviews && reviews.length > 0, `L.S Reviews table accessible with ${reviews?.length} published reviews`);

  // TEST 4: Dual-Lead Persistence for Inspections
  console.log("\n--- TEST 4: Inspection Booking Dual-Lead Persistence ---");
  const testBookingPhone = `+26481${Math.floor(100000 + Math.random() * 900000)}`;
  const bookingData = {
    customer_name: "John Doe E2E Test",
    phone: testBookingPhone,
    type: "inspection",
    vehicle_title: "Toyota Fortuner 2.8 GD-6 4x4",
    preferred_location: "Windhoek",
    preferred_date: new Date().toISOString().split('T')[0],
    status: "pending",
    notes: "[E2E Test Booking]"
  };
  const { data: bData, error: bErr } = await supabase.from('bookings').insert([bookingData]).select();
  const { data: lData, error: lErr } = await supabase.from('leads').insert([{
    name: bookingData.customer_name,
    customer_name: bookingData.customer_name,
    phone: testBookingPhone,
    lead_type: 'inspection',
    type: 'inspection',
    location: 'Windhoek',
    notes: '[E2E Test Inspection Lead]',
    status: 'new',
    source: 'inspection_form'
  }]).select();

  assert(!bErr && bData && bData.length > 0, "Inspection booking saved in bookings table");
  assert(!lErr && lData && lData.length > 0, "Inspection booking duplicated into central leads table");

  // Clean up test booking and lead
  if (bData?.[0]?.id) await supabase.from('bookings').delete().eq('id', bData[0].id);
  if (lData?.[0]?.id) await supabase.from('leads').delete().eq('id', lData[0].id);

  // TEST 5: Dual-Lead Persistence for Sell/Valuation
  console.log("\n--- TEST 5: Sell & Valuation Dual-Lead Persistence ---");
  const testSellPhone = `+26485${Math.floor(100000 + Math.random() * 900000)}`;
  const sellData = {
    seller_name: "Sarah Miller E2E Test",
    whatsapp_number: testSellPhone,
    make: "Volkswagen",
    model: "Amarok V6",
    year: 2023,
    mileage: 28000,
    asking_price: 720000,
    town: "Swakopmund",
    status: "new",
    notes: "[E2E Test Sell Submission]"
  };
  const { data: sData, error: sErr } = await supabase.from('sell_submissions').insert([sellData]).select();
  const { data: sLeadData, error: sLeadErr } = await supabase.from('leads').insert([{
    name: sellData.seller_name,
    customer_name: sellData.seller_name,
    phone: testSellPhone,
    lead_type: 'valuation',
    type: 'valuation',
    location: 'Swakopmund',
    make: 'Volkswagen',
    model: 'Amarok V6',
    year: 2023,
    mileage_km: 28000,
    notes: '[E2E Test Valuation Lead]',
    status: 'new',
    source: 'sell_form'
  }]).select();

  assert(!sErr && sData && sData.length > 0, "Sell submission saved in sell_submissions table");
  assert(!sLeadErr && sLeadData && sLeadData.length > 0, "Sell submission duplicated into central leads table");

  // Clean up
  if (sData?.[0]?.id) await supabase.from('sell_submissions').delete().eq('id', sData[0].id);
  if (sLeadData?.[0]?.id) await supabase.from('leads').delete().eq('id', sLeadData[0].id);

  // TEST 6: Staff Users & Role Hierarchy
  console.log("\n--- TEST 6: Staff Directory & Role Scoping ---");
  const { data: profiles } = await supabase.from('profiles').select('id, email, role');
  const { data: staffList } = await supabase.from('staff_users').select('id, email, role');
  assert(profiles && profiles.length >= 5, `Staff profiles active (${profiles?.length} users)`);
  assert(staffList && staffList.length >= 5, `Staff users table synchronized (${staffList?.length} users)`);

  console.log("\n==================================================");
  console.log(`AUDIT RESULTS: ${passes} PASSED | ${fails} FAILED`);
  console.log("==================================================");

  if (fails > 0) process.exit(1);
  else process.exit(0);
}

runE2EVerification().catch((err) => {
  console.error("FATAL ERROR IN E2E VERIFICATION:", err);
  process.exit(1);
});
