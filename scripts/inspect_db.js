const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function run() {
  console.log("Inspecting Supabase database tables...");

  const tables = ["vehicles", "leads", "reviews", "bookings", "profiles", "staff_users"];

  for (const table of tables) {
    console.log(`\nTable: ${table}`);
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .limit(1);

      if (error) {
        console.error(`Error querying table ${table}:`, error.message);
        continue;
      }

      if (data) {
        const keys = data.length > 0 ? Object.keys(data[0]) : ["(empty table, no rows)"];
        console.log("Columns (from sample row):", keys);
      }
    } catch (err) {
      console.error(`Exception querying table ${table}:`, err.message);
    }
  }
}

run();
