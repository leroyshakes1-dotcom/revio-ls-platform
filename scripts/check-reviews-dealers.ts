import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  const { data: reviews } = await supabase.from("reviews").select("*");
  console.log("Reviews in DB:", reviews);

  const { data: dealers } = await supabase.from("dealers").select("*");
  console.log("Dealers in DB:", dealers);
}

main().catch(console.error);
