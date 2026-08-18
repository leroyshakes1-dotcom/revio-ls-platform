const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

async function run() {
  const url = `${supabaseUrl}/rest/v1/`;
  console.log(`Fetching OpenAPI schema from: ${url}`);
  try {
    const res = await fetch(url, {
      headers: {
        "apikey": serviceRoleKey,
        "Authorization": `Bearer ${serviceRoleKey}`
      }
    });
    if (!res.ok) {
      console.error(`HTTP error! status: ${res.status}`);
      console.error(await res.text());
      return;
    }
    const data = await res.json();
    console.log("Successfully fetched OpenAPI schema.");
    
    console.log("\n--- EXPOSED TABLES ---");
    const definitions = data.definitions || {};
    const tableNames = Object.keys(definitions);
    for (const tableName of tableNames) {
      console.log(`\nTable: ${tableName}`);
      const properties = definitions[tableName].properties || {};
      const columns = Object.keys(properties);
      console.log("Columns:", columns);
    }
  } catch (err) {
    console.error("Error fetching schema:", err);
  }
}

run();
