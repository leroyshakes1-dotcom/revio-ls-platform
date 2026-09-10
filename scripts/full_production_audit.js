const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey || anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const supabaseAnon = createClient(supabaseUrl, anonKey);

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  blocked: 0,
  details: []
};

function record(name, status, message, error = null) {
  results.total++;
  if (status === 'PASS') results.passed++;
  else if (status === 'FAIL') results.failed++;
  else results.blocked++;

  results.details.push({ name, status, message, error: error ? String(error.message || error) : null });
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${icon} [${status}] ${name}: ${message}`);
  if (error) console.error('   Details:', error);
}

async function runAudit() {
  console.log('\n==================================================');
  console.log('  REVIO AUTOMOTIVE — FULL PRODUCTION AUDIT SUITE  ');
  console.log('==================================================\n');

  // TEST SUITE 1: DATABASE CONNECTIVITY & CREDENTIALS
  console.log('--- 1. CREDENTIALS & DB CONNECTIVITY ---');
  if (!supabaseUrl) {
    record('ENV_SUPABASE_URL', 'FAIL', 'NEXT_PUBLIC_SUPABASE_URL is missing in .env.local');
  } else {
    record('ENV_SUPABASE_URL', 'PASS', `Supabase URL configured: ${supabaseUrl}`);
  }

  if (!serviceRoleKey) {
    record('ENV_SERVICE_ROLE_KEY', 'FAIL', 'SUPABASE_SERVICE_ROLE_KEY is missing');
  } else {
    record('ENV_SERVICE_ROLE_KEY', 'PASS', 'SUPABASE_SERVICE_ROLE_KEY is present');
  }

  // TEST SUITE 2: VEHICLES & POWER FIGURES CRUD
  console.log('\n--- 2. VEHICLES & POWER FIGURES (TORQUE/ENGINE/HP) ---');
  const testVehicleId = `audit-veh-${Date.now()}`;
  try {
    const { data: insertData, error: insertErr } = await supabaseAdmin.from('vehicles').insert([{
      id: testVehicleId,
      title: 'Audit 2024 Toyota Land Cruiser 300 V6',
      make: 'Toyota',
      model: 'Land Cruiser 300',
      year: 2024,
      price_nad: 1850000,
      price: 1850000,
      market_price_nad: 1950000,
      mileage_km: 12000,
      mileage: 12000,
      horsepower: 409,
      power_hp: 409,
      torque_nm: 650,
      engine: '3.5L Twin-Turbo V6',
      fuel_consumption: '11.2 L/100km',
      location_city: 'Windhoek',
      dealership: 'Indongo Toyota Windhoek',
      status: 'published',
      featured: true,
      sold: false
    }]).select().single();

    if (insertErr) throw insertErr;
    record('VEHICLE_INSERT_WITH_SPECS', 'PASS', `Vehicle created with 409 HP, 650 Nm Torque, 3.5L Twin-Turbo V6 engine`);
  } catch (err) {
    record('VEHICLE_INSERT_WITH_SPECS', 'FAIL', 'Failed to insert vehicle with power telemetry', err);
  }

  // Verify telemetry fields persisted
  try {
    const { data: readData, error: readErr } = await supabaseAdmin
      .from('vehicles')
      .select('id, title, horsepower, torque_nm, engine, fuel_consumption')
      .eq('id', testVehicleId)
      .single();

    if (readErr) throw readErr;
    if (readData.torque_nm == 650 && readData.engine === '3.5L Twin-Turbo V6' && readData.horsepower == 409) {
      record('VEHICLE_SPECS_PERSISTENCE', 'PASS', `Verified stored specs: ${readData.engine} | ${readData.horsepower} HP | ${readData.torque_nm} Nm`);
    } else {
      record('VEHICLE_SPECS_PERSISTENCE', 'FAIL', `Stored values do not match input: ${JSON.stringify(readData)}`);
    }
  } catch (err) {
    record('VEHICLE_SPECS_PERSISTENCE', 'FAIL', 'Failed reading persisted vehicle specs', err);
  }

  // Update vehicle
  try {
    const { error: updateErr } = await supabaseAdmin
      .from('vehicles')
      .update({ torque_nm: 700, price_nad: 1800000 })
      .eq('id', testVehicleId);
    if (updateErr) throw updateErr;
    record('VEHICLE_UPDATE', 'PASS', 'Vehicle updated torque to 700 Nm successfully');
  } catch (err) {
    record('VEHICLE_UPDATE', 'FAIL', 'Vehicle update failed', err);
  }

  // Delete test vehicle
  try {
    const { error: delErr } = await supabaseAdmin.from('vehicles').delete().eq('id', testVehicleId);
    if (delErr) throw delErr;
    record('VEHICLE_DELETE', 'PASS', 'Audit test vehicle cleaned up cleanly');
  } catch (err) {
    record('VEHICLE_DELETE', 'FAIL', 'Failed to clean up test vehicle', err);
  }

  // TEST SUITE 3: CUSTOMER INPUTS & LEADS INBOX
  console.log('\n--- 3. CUSTOMER LEADS & INBOX CRUD ---');
  let testLeadId = null;
  try {
    const { data: leadData, error: leadErr } = await supabaseAdmin.from('leads').insert([{
      name: 'Dr. Petrus Nangolo',
      phone: '+264 81 234 5678',
      email: 'petrus.nangolo@gmail.com',
      lead_type: 'consultation',
      notes: '[Location: Windhoek] Customer requesting quotation for Hilux GD-6',
      status: 'new',
      source: 'website_direct'
    }]).select().single();

    if (leadErr) throw leadErr;
    testLeadId = leadData.id;
    record('CUSTOMER_LEAD_CAPTURE', 'PASS', `Customer lead inserted with UUID ${testLeadId}`);
  } catch (err) {
    record('CUSTOMER_LEAD_CAPTURE', 'FAIL', 'Failed inserting customer lead', err);
  }

  if (testLeadId) {
    // Update lead status
    try {
      const { error: statusErr } = await supabaseAdmin
        .from('leads')
        .update({ status: 'contacted' })
        .eq('id', testLeadId);
      if (statusErr) throw statusErr;
      record('LEAD_STATUS_UPDATE', 'PASS', 'Updated lead status from "new" to "contacted"');
    } catch (err) {
      record('LEAD_STATUS_UPDATE', 'FAIL', 'Failed updating lead status', err);
    }

    // Clean up
    try {
      await supabaseAdmin.from('leads').delete().eq('id', testLeadId);
      record('LEAD_CLEANUP', 'PASS', 'Test lead cleaned up successfully');
    } catch (err) {
      record('LEAD_CLEANUP', 'FAIL', 'Failed cleaning up test lead', err);
    }
  }

  // TEST SUITE 4: BOOKINGS (TEST DRIVES & 150-PT INSPECTIONS)
  console.log('\n--- 4. BOOKINGS SYSTEM ---');
  let testBookingId = null;
  try {
    const { data: bookData, error: bookErr } = await supabaseAdmin.from('bookings').insert([{
      customer_name: 'Meme Selma Amadhila',
      phone: '+264 81 987 6543',
      email: 'selma.amadhila@yahoo.com',
      vehicle_title: '2024 Ford Ranger Raptor 3.0 V6',
      preferred_location: 'Swakopmund',
      preferred_date: new Date().toISOString().split('T')[0],
      type: 'test_drive',
      status: 'pending',
      notes: 'Customer requesting coastal test drive'
    }]).select().single();

    if (bookErr) throw bookErr;
    testBookingId = bookData.id;
    record('BOOKING_CREATION', 'PASS', `Test drive booking created with ID ${testBookingId}`);
  } catch (err) {
    record('BOOKING_CREATION', 'FAIL', 'Failed creating test drive booking', err);
  }

  if (testBookingId) {
    try {
      const { error: bUpdateErr } = await supabaseAdmin
        .from('bookings')
        .update({ status: 'confirmed', admin_notes: 'Inspector dispatched to Swakopmund' })
        .eq('id', testBookingId);
      if (bUpdateErr) throw bUpdateErr;
      record('BOOKING_STATUS_UPDATE', 'PASS', 'Booking confirmed and admin notes added');
    } catch (err) {
      record('BOOKING_STATUS_UPDATE', 'FAIL', 'Failed updating booking status', err);
    }

    try {
      await supabaseAdmin.from('bookings').delete().eq('id', testBookingId);
      record('BOOKING_CLEANUP', 'PASS', 'Test booking cleaned up successfully');
    } catch (err) {
      record('BOOKING_CLEANUP', 'FAIL', 'Failed cleaning up test booking', err);
    }
  }

  // TEST SUITE 5: SELL / VALUATION SUBMISSIONS & PROMOTE TO LIVE LISTING
  console.log('\n--- 5. SELL SUBMISSIONS & PROMOTION PIPELINE ---');
  let testSubId = null;
  try {
    const { data: subData, error: subErr } = await supabaseAdmin.from('sell_submissions').insert([{
      seller_name: 'Henning Viljoen',
      whatsapp_number: '+264 81 555 4321',
      email: 'henning.v@iway.na',
      make: 'Volkswagen',
      model: 'Amarok 3.0 V6 TDI',
      year: 2023,
      mileage: 38000,
      asking_price: 720000,
      town: 'Windhoek',
      notes: 'Includes canopy and off-road bullbar',
      status: 'new'
    }]).select().single();

    if (subErr) throw subErr;
    testSubId = subData.id;
    record('SELL_SUBMISSION_CAPTURE', 'PASS', `Sell submission created with ID ${testSubId}`);
  } catch (err) {
    record('SELL_SUBMISSION_CAPTURE', 'FAIL', 'Failed creating sell submission', err);
  }

  if (testSubId) {
    // Test promotion to live marketplace
    const promotedVehId = `audit-promoted-${Date.now()}`;
    try {
      const [{ error: vErr }, { error: sErr }] = await Promise.all([
        supabaseAdmin.from('vehicles').insert([{
          id: promotedVehId,
          title: '2023 Volkswagen Amarok 3.0 V6 TDI',
          make: 'Volkswagen',
          model: 'Amarok',
          year: 2023,
          price_nad: 720000,
          price: 720000,
          mileage_km: 38000,
          mileage: 38000,
          location_city: 'Windhoek',
          status: 'published',
          condition_tier: 'Platinum',
          seller_type: 'Private Seller'
        }]),
        supabaseAdmin.from('sell_submissions').update({ status: 'listed' }).eq('id', testSubId)
      ]);

      if (vErr) throw vErr;
      if (sErr) throw sErr;
      record('PROMOTE_SUBMISSION_TO_LISTING', 'PASS', `Submission promoted to marketplace vehicle: ${promotedVehId}`);

      // Clean up promoted vehicle
      await supabaseAdmin.from('vehicles').delete().eq('id', promotedVehId);
    } catch (err) {
      record('PROMOTE_SUBMISSION_TO_LISTING', 'FAIL', 'Failed promoting submission to vehicle', err);
    }

    try {
      await supabaseAdmin.from('sell_submissions').delete().eq('id', testSubId);
      record('SELL_SUBMISSION_CLEANUP', 'PASS', 'Test sell submission cleaned up successfully');
    } catch (err) {
      record('SELL_SUBMISSION_CLEANUP', 'FAIL', 'Failed cleaning up test submission', err);
    }
  }

  // TEST SUITE 6: DEALERS MANAGEMENT
  console.log('\n--- 6. DEALERS DIRECTORY & VERIFICATION ---');
  const crypto = require('crypto');
  let testDealerId = crypto.randomUUID();
  try {
    const { data: dData, error: dErr } = await supabaseAdmin.from('dealers').insert([{
      id: testDealerId,
      company_name: 'Audit Motors Windhoek',
      slug: `audit-motors-${Date.now()}`,
      city: 'Windhoek',
      contact_name: 'Dealer Principal',
      phone: '+264 61 222 333',
      email: 'info@auditmotors.com.na',
      verified: true,
      status: 'active'
    }]).select().single();

    if (dErr) throw dErr;
    record('DEALER_CREATION', 'PASS', `Verified dealer created: ${dData.company_name}`);

    // Update
    const { error: dUpErr } = await supabaseAdmin.from('dealers').update({ city: 'Swakopmund' }).eq('id', testDealerId);
    if (dUpErr) throw dUpErr;
    record('DEALER_UPDATE', 'PASS', 'Dealer updated city to Swakopmund');

    // Delete
    await supabaseAdmin.from('dealers').delete().eq('id', testDealerId);
    record('DEALER_CLEANUP', 'PASS', 'Test dealer cleaned up successfully');
  } catch (err) {
    record('DEALER_MANAGEMENT', 'FAIL', 'Dealer CRUD failure', err);
  }

  // TEST SUITE 7: 150-POINT INSPECTION REPORTS
  console.log('\n--- 7. 150-POINT INSPECTION SYSTEM ---');
  let testInspId = `audit-insp-${Date.now()}`;
  try {
    const { data: iData, error: iErr } = await supabaseAdmin.from('inspections').insert([{
      id: testInspId,
      vehicle_id: 'ford-ranger-raptor-3.0-v6',
      inspector_name: 'Master Tech L.S Performance',
      overall_score: 98,
      exterior_score: 97,
      interior_score: 99,
      mechanical_score: 98,
      paint_thickness_avg: 115,
      diagnostic_codes: 'OBD-II Clean - Zero Faults',
      notes: 'Pristine showroom condition vehicle',
      status: 'completed'
    }]).select().single();

    if (iErr) throw iErr;
    record('INSPECTION_CREATION', 'PASS', `Inspection report created with overall score 98/100`);

    // Clean up
    await supabaseAdmin.from('inspections').delete().eq('id', testInspId);
    record('INSPECTION_CLEANUP', 'PASS', 'Test inspection cleaned up successfully');
  } catch (err) {
    record('INSPECTION_SYSTEM', 'FAIL', 'Inspection report creation failed', err);
  }

  // TEST SUITE 8: STAFF AUTH & PERMISSIONS
  console.log('\n--- 8. STAFF ACCOUNTS & PERMISSIONS ---');
  try {
    const { data: profiles, error: pErr } = await supabaseAdmin.from('profiles').select('*');
    if (pErr) throw pErr;
    const staffOwners = (profiles || []).filter(p => p.role === 'owner' || p.role === 'staff');
    record('STAFF_PROFILE_AUDIT', 'PASS', `Found ${staffOwners.length} staff/owner accounts in profiles table`);
    staffOwners.forEach(s => {
      console.log(`   - ${s.email} (${s.role})`);
    });
  } catch (err) {
    record('STAFF_PROFILE_AUDIT', 'FAIL', 'Failed checking staff profiles', err);
  }

  console.log('\n==================================================');
  console.log(`AUDIT COMPLETE: ${results.passed}/${results.total} PASSED, ${results.failed} FAILED, ${results.blocked} BLOCKED`);
  console.log('==================================================\n');
}

runAudit();
