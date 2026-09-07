import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  console.log("Checking Supabase tables...");

  const { data: vehicles, count: vCount, error: vErr } = await supabase
    .from("vehicles")
    .select("id, title, make, model, price_nad, featured, status, hero_image, inspection_score", { count: "exact" });
  console.log("Vehicles:", vCount, "Error:", vErr?.message);
  if (vehicles) {
    console.log("Sample vehicles:", JSON.stringify(vehicles.slice(0, 3), null, 2));
  }

  const { count: dCount, error: dErr } = await supabase.from("dealers").select("*", { count: "exact", head: true });
  console.log("Dealers count:", dCount, "Error:", dErr?.message);

  const { count: rCount, error: rErr } = await supabase.from("reviews").select("*", { count: "exact", head: true });
  console.log("Reviews count:", rCount, "Error:", rErr?.message);

  const { count: sCount, error: sErr } = await supabase.from("sell_submissions").select("*", { count: "exact", head: true });
  console.log("Sell submissions count:", sCount, "Error:", sErr?.message);

  const { count: bCount, error: bErr } = await supabase.from("bookings").select("*", { count: "exact", head: true });
  console.log("Bookings count:", bCount, "Error:", bErr?.message);

  const { count: lCount, error: lErr } = await supabase.from("leads").select("*", { count: "exact", head: true });
  console.log("Leads count:", lCount, "Error:", lErr?.message);

  const { count: iCount, error: iErr } = await supabase.from("inspection_reports").select("*", { count: "exact", head: true });
  console.log("Inspection reports count:", iCount, "Error:", iErr?.message);
}

main().catch(console.error);
