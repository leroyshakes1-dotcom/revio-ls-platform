const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = "https://nrstwehtokajkfkuhkwh.supabase.co";
const serviceRoleKey = "sb_secret_4npz9PVQn6TZeT96MCca5w_Em-CaDmm";
const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

async function main() {
  const tables = ["profiles", "vehicles", "leads", "reviews", "inspections"];
  
  for (const t of tables) {
    console.log("\n=== " + t.toUpperCase() + " columns ===");
    const { data: row } = await admin.from(t).select("*").limit(1);
    if (row && row.length > 0) {
      console.log("Columns: " + Object.keys(row[0]).join(", "));
      console.log("Sample: " + JSON.stringify(row[0], null, 2));
    } else {
      console.log("(empty table)");
    }
  }

  console.log("\n=== AUTH USERS ===");
  const { data: usersData } = await admin.auth.admin.listUsers();
  if (usersData && usersData.users) {
    for (const u of usersData.users) {
      console.log("User: " + u.email + " | id: " + u.id + " | created: " + u.created_at);
    }
  }
}

main().catch(console.error);
