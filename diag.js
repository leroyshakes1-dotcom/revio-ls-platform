const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = "https://nrstwehtokajkfkuhkwh.supabase.co";
const serviceRoleKey = "sb_secret_4npz9PVQn6TZeT96MCca5w_Em-CaDmm";
const anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5yc3R3ZWh0b2thamtma3Voa3doIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NTQxMjIsImV4cCI6MjEwMTMzMDEyMn0.JWoVCIEOdGZZwe_RDpFYrxuMHK2JQ9qXzX9wQPBgzog";

const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
const anon = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });

const TABLES = [
  "profiles","vehicles","leads","bookings","reviews","dealers",
  "blog_posts","sell_submissions","inspections","staff_users",
  "saved_vehicles","site_content","vehicle_images","bids",
  "notifications","media_items"
];

async function main() {
  console.log("=== TABLE STATUS ===");
  for (const t of TABLES) {
    const { error, count } = await admin.from(t).select("*", { count: "exact", head: true });
    if (error) {
      console.log("X " + t + ": " + error.message);
    } else {
      console.log("OK " + t + ": " + count + " rows");
    }
  }

  console.log("\n=== ANON INSERT: leads ===");
  const { error: e1 } = await anon.from("leads").insert({
    customer_name: "DiagTest", phone: "+264000000000", email: "test@t.com",
    lead_type: "test", status: "new", source: "diag"
  });
  console.log(e1 ? "X leads: " + e1.message + " (code:" + e1.code + ")" : "OK leads insert");

  console.log("\n=== ANON INSERT: bookings ===");
  const { error: e2 } = await anon.from("bookings").insert({
    type: "test_drive", customer_name: "DiagTest", phone: "+264000000000", status: "pending"
  });
  console.log(e2 ? "X bookings: " + e2.message + " (code:" + e2.code + ")" : "OK bookings insert");

  console.log("\n=== ANON INSERT: sell_submissions ===");
  const { error: e3 } = await anon.from("sell_submissions").insert({
    seller_name: "DiagTest", whatsapp_number: "+264000000000",
    make: "Test", model: "Diag", year: 2024, status: "new"
  });
  console.log(e3 ? "X sell_submissions: " + e3.message + " (code:" + e3.code + ")" : "OK sell_submissions insert");

  console.log("\n=== STAFF AUTH ===");
  const { data: signIn, error: signInErr } = await anon.auth.signInWithPassword({
    email: "staff@revioautomotive.com", password: "RevioStaffPassword2026!"
  });
  if (signInErr) {
    console.log("X Staff sign-in: " + signInErr.message);
  } else {
    console.log("OK Staff sign-in, uid=" + signIn.user.id);

    const staffClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false },
      global: { headers: { Authorization: "Bearer " + signIn.session.access_token } }
    });

    // Check profile role
    const { data: profile } = await staffClient.from("profiles").select("role").eq("id", signIn.user.id).maybeSingle();
    console.log("Staff profile role: " + JSON.stringify(profile));

    // Check staff_users
    const { data: staffRow } = await staffClient.from("staff_users").select("*").eq("id", signIn.user.id).maybeSingle();
    console.log("Staff_users row: " + JSON.stringify(staffRow));

    const staffTests = [
      { table: "vehicles", payload: { id: "veh-diag-test", title: "Diag", make: "T", model: "D", year: 2024, price: 500000, status: "published" } },
      { table: "dealers", payload: { company_name: "Diag Dealer", slug: "diag-dealer-test", phone: "+264000", email: "t@t.com" } },
      { table: "reviews", payload: { id: "rev-diag-test", title: "Diag Review", rating: 9, status: "published" } },
      { table: "blog_posts", payload: { title: "Diag Article", slug: "diag-art-test", published: false } },
      { table: "inspections", payload: { id: "insp-diag-test", vehicle_id: "veh-diag-test", overall_score: 95 } },
    ];

    for (const { table, payload } of staffTests) {
      const { error } = await staffClient.from(table).insert(payload);
      console.log(error ? "X staff " + table + " insert: " + error.message + " (code:" + error.code + ")" : "OK staff " + table + " insert");
    }

    // Staff update on sell_submissions
    const { error: sse } = await staffClient.from("sell_submissions").update({ status: "contacted" }).eq("seller_name", "DiagTest");
    console.log(sse ? "X staff sell_submissions update: " + sse.message : "OK staff sell_submissions update");

    // Staff read all leads
    const { data: allLeads, error: leadsErr } = await staffClient.from("leads").select("id, customer_name, status").limit(3);
    console.log(leadsErr ? "X staff leads read: " + leadsErr.message : "OK staff leads read: " + JSON.stringify(allLeads));

    // Staff read all bookings
    const { data: allBookings, error: bookErr } = await staffClient.from("bookings").select("id, customer_name, status").limit(3);
    console.log(bookErr ? "X staff bookings read: " + bookErr.message : "OK staff bookings read: " + JSON.stringify(allBookings));
  }

  console.log("\n=== is_staff() RPC ===");
  const { data: fn, error: fnE } = await admin.rpc("is_staff");
  console.log(fnE ? "X is_staff(): " + fnE.message : "OK is_staff(): " + fn);

  console.log("\n=== ALL PROFILES ===");
  const { data: profs } = await admin.from("profiles").select("id, email, role, full_name");
  console.log(JSON.stringify(profs, null, 2));

  console.log("\n=== ALL STAFF_USERS ===");
  const { data: su } = await admin.from("staff_users").select("*");
  console.log(JSON.stringify(su, null, 2));

  // Cleanup
  console.log("\n=== CLEANUP ===");
  await admin.from("leads").delete().eq("customer_name", "DiagTest");
  await admin.from("bookings").delete().eq("customer_name", "DiagTest");
  await admin.from("sell_submissions").delete().eq("seller_name", "DiagTest");
  await admin.from("inspections").delete().eq("id", "insp-diag-test");
  await admin.from("blog_posts").delete().eq("slug", "diag-art-test");
  await admin.from("reviews").delete().eq("id", "rev-diag-test");
  await admin.from("dealers").delete().eq("slug", "diag-dealer-test");
  await admin.from("vehicles").delete().eq("id", "veh-diag-test");
  console.log("Cleanup done");
}

main().catch(console.error);
