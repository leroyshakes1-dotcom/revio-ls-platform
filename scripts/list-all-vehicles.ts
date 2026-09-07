import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  const { data, error } = await supabase
    .from("vehicles")
    .select("id, title, make, model, price, mileage, year, gearbox, fuel_type, body_type, images, hero_image, featured");
  if (error) {
    console.error("Error:", error);
    return;
  }
  console.log(`Found ${data.length} vehicles:`);
  data.forEach((v, idx) => {
    console.log(`${idx + 1}. [${v.id}] ${v.title} | make=${v.make} | model=${v.model} | price=${v.price} | imagesCount=${v.images?.length} | hero_image=${v.hero_image} | featured=${v.featured}`);
  });
}

main().catch(console.error);
