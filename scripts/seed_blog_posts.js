const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const ARTICLES = [
  {
    slug: "buy-used-car-namibia",
    title: "How to Buy a Used Car in Namibia: The Complete Guide",
    category: "Buying Guides",
    summary: "Navigating the Namibian used car market requires attention to NaTIS documentation, desert climate wear, import duties, and dealership certification.",
    content: [
      "Buying a used vehicle in Windhoek, Swakopmund, or northern Namibia comes with unique challenges, including extreme climate conditions, gravel road chassis stress, and NaTIS registration verification.",
      "First, always request a full NaTIS registration certificate (blue document) and ensure the seller's ID matches the registered owner. Verify that there are no outstanding traffic fines or financial encumbrances registered against the vehicle.",
      "Second, inspect the vehicle's underside for chassis rust if the car spent time along coastal towns like Swakopmund or Walvis Bay. Coastal salt fog severely accelerates undercarriage corrosion.",
      "Finally, insist on a 150-point Revio technical inspection report. A certified inspection tests engine cylinder compression, transmission fluid condition, and original paint thickness to detect past accident repairs."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
    tags: ["NaTIS blue paper", "Rust inspection", "150-point report", "Namibia car buying"],
    featured: true
  },
  {
    slug: "new-vs-used",
    title: "New vs Used Cars in Namibia: What's Right For You?",
    category: "Buying Guides",
    summary: "Compare the total cost of ownership, warranty protections, depreciation curves, and resale values for new vs pre-owned vehicles in Namibia.",
    content: [
      "Choosing between a brand-new vehicle and a certified pre-owned model in Namibia is primarily an equation of depreciation versus warranty peace of mind.",
      "Brand new vehicles lose 15% to 20% of their value in the first year alone. However, they come with comprehensive manufacturer service plans and factory warranties covering critical powertrain components.",
      "Certified pre-owned vehicles between 2 and 4 years old offer the sweet spot of value. The initial steep depreciation hit has been absorbed by the previous owner, yet the car has plenty of reliable lifespan left.",
      "For rough Namibian terrain, proven platforms like the Toyota Hilux or Land Cruiser retain exceptionally strong residual value, making a 2-year-old certified model one of the smartest investments in the country."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    tags: ["Depreciation", "Warranty", "Certified Pre-Owned", "Resale value"],
    featured: true
  },
  {
    slug: "petrol-vs-diesel",
    title: "Petrol vs Diesel in Namibia: Pros & Cons",
    category: "Buying Guides",
    summary: "Analyze fuel consumption, high-sulphur diesel considerations, towing torque, and long-distance overland capabilities across Namibia.",
    content: [
      "When traversing thousands of kilometers across Namibian highways, gravel tracks, and desert trails, your choice of fuel makes a huge operational difference.",
      "Diesel engines provide superior low-end torque for heavy towing and sand dune driving, coupled with approximately 25% to 30% better fuel economy on long highway journeys between towns.",
      "However, modern turbo-diesel engines require 50ppm low-sulphur diesel and strict fuel filter replacement cycles to protect expensive common-rail injectors and high-pressure pumps.",
      "Naturally aspirated petrol engines are simpler to maintain, suffer fewer issues with variable fuel quality in remote rural areas, and have lower repair costs when out of warranty."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=80",
    tags: ["Diesel 50ppm", "Petrol reliability", "Towing torque", "Fuel economy"],
    featured: true
  },
  {
    slug: "vehicle-finance-guide",
    title: "Understanding Vehicle Finance in Namibia",
    category: "Buying Guides",
    summary: "A practical guide to Namibian prime interest rates, deposit strategies, balloon payments, and bank pre-approval requirements.",
    content: [
      "Vehicle asset finance in Namibia is governed by Bank of Namibia regulations, with commercial banks like Standard Bank, FNB Namibia, Bank Windhoek, and Nedbank offering installment sale agreements.",
      "Interest rates are typically pegged to the prime lending rate (averaging ~11.0% to 12.5%). Putting down a 10% to 20% deposit substantially reduces your monthly installment and total interest paid over 54 to 72 months.",
      "Balloon payments can reduce your monthly installment, but come with a lump-sum liability at the end of the term. We advise against balloon payments higher than 20% to prevent negative equity.",
      "Pre-approval gives you strong bargaining power with dealerships. Gather 3 months of bank statements, latest payslips, and proof of residence before negotiating."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    tags: ["Asset finance", "Prime rate", "Deposit", "Balloon payments"],
    featured: false
  },
  {
    slug: "pre-purchase-checklist",
    title: "What to Check Before Buying a Used Car: 20-Point Checklist",
    category: "Buying Guides",
    summary: "The essential physical, mechanical, and documentation checklist to conduct before transferring funds for any private or dealership car.",
    content: [
      "Before committing to a vehicle purchase, a structured inspection process is essential to avoid costly surprises.",
      "Check 1: Documentation. Verify the NaTIS blue certificate, license disc expiry date, police clearance status, and VIN stamp on the chassis rail.",
      "Check 2: Exterior & Paint. Look for uneven panel gaps, overspray on rubber trim, and mismatching orange peel textures that signify past structural repairs.",
      "Check 3: Under the Hood. Inspect for oil leaks around the valve cover, milky coolant indicating a blown head gasket, and brittle cooling hoses.",
      "Check 4: Test Drive. Test cold start behavior, steering wheel vibrations at 100 km/h, braking straightness, and 4x4 low-range engagement."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
    tags: ["Pre-purchase", "Checklist", "VIN check", "Cold start"],
    featured: false
  },
  {
    slug: "scam-warning-signs",
    title: "Common Vehicle Scam Warning Signs in Namibia",
    category: "Buying Guides",
    summary: "Protect yourself from cloned registration papers, phantom online sellers, escrow payment scams, and tampered odometers.",
    content: [
      "As digital vehicle marketplaces grow in Namibia, fraudulent sellers exploit buyers through fake listings and deposit requests.",
      "Warning Sign 1: Unrealistic Pricing. If a late-model Toyota Hilux or Fortuner is listed at 50% below market value with an urgent overseas seller story, it is almost certainly a scam.",
      "Warning Sign 2: Deposit Demands. Never transfer an EFT holding deposit before physically inspecting the vehicle and meeting the seller at a secure, public location or verified dealership.",
      "Warning Sign 3: Digital Paperwork Only. Always insist on seeing original, physical NaTIS blue papers and verifying them with the local NaTIS registering authority."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
    tags: ["Scam warning", "Safe transactions", "Deposit fraud", "NaTIS verification"],
    featured: false
  },
  {
    slug: "how-inspection-works",
    title: "How Revio's 150-Point Inspection Works",
    category: "Inspection & Condition",
    summary: "Behind the scenes of Revio's mobile diagnostic inspection: paint depth ultrasonics, OBD-II telemetry scans, and mechanical road testing.",
    content: [
      "Revio's 150-point diagnostic inspection provides uncompromising mechanical and structural transparency for vehicle buyers in Namibia.",
      "Our certified master inspectors use digital ultrasonic coating gauges across 24 exterior body panels to verify factory paint thickness (100–120 µm) and uncover hidden body filler.",
      "An advanced OBD-II computer diagnostic scan queries every onboard ECU module, identifying active and pending fault codes, transmission slippage metrics, and verified odometer logs.",
      "Finally, the vehicle undergoes a rigorous 15-minute road test and 4x4 drivetrain evaluation, resulting in an objective digital scorecard and condition certification."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80",
    tags: ["150-point inspection", "Ultrasonic paint", "OBD-II diagnostics", "Road test"],
    featured: false
  },
  {
    slug: "deal-score-explained",
    title: "Understanding the Revio Deal Score™ System",
    category: "Inspection & Condition",
    summary: "Learn how Revio's automated valuation engine analyzes live Namibian market prices, mileage decay, service history, and inspection results.",
    content: [
      "The Revio Deal Score™ is an algorithmic rating from 0 to 10 that provides instant market transparency for vehicle buyers and sellers in Namibia.",
      "Our valuation engine calculates real-time price deviation against historical sales of identical makes and models across Windhoek and coastal dealerships.",
      "Weights are assigned to 4 key pillars: Market Price Delta (40%), Physical Inspection Rating (20%), Service Logbook Verification (20%), and Mileage vs Age Ratio (20%).",
      "A Deal Score above 9.0 indicates an exceptional value vehicle with verified mechanical backing and low ownership risk."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    tags: ["Deal Score", "Fair pricing", "Valuation algorithm", "Transparency"],
    featured: false
  },
  {
    slug: "reading-inspection-report",
    title: "How to Read & Interpret a Revio Inspection Report",
    category: "Inspection & Condition",
    summary: "A step-by-step breakdown of condition grades, mechanical scores, wear indicators, and diagnostic telemetry findings.",
    content: [
      "Every Revio 150-point inspection report is designed to give you instant clarity on a vehicle's mechanical and aesthetic condition.",
      "The report begins with the Overall Score (out of 100) and Condition Tier (Platinum, Gold, or Silver), followed by categorical scores for Mechanical, Exterior, Interior, and Electrical systems.",
      "Pay close attention to the Diagnostic Code section. A clean scan confirms that all engine sensors, catalytic converters, and transmission controllers are functioning within OEM tolerances.",
      "The report also includes millimeter measurements for remaining brake pad thickness and tire tread depth, allowing you to budget for upcoming maintenance."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    tags: ["Inspection report", "Condition tiers", "Score interpretation", "Brake wear"],
    featured: false
  },
  {
    slug: "paint-thickness",
    title: "Paint Thickness Testing Explained: Spotting Hidden Damage",
    category: "Inspection & Condition",
    summary: "How ultrasonic digital paint gauges detect body filler, panel replacements, and structural collision repairs.",
    content: [
      "Cosmetic vehicle resprays frequently conceal heavy structural accident damage. Digital paint depth testing is the most reliable way to uncover the truth.",
      "Original factory automotive paint on most Japanese, German, and European vehicles measures between 90 and 130 micrometers (µm).",
      "If a reading exceeds 200 µm, the panel has undergone repainting. Readings above 500 µm indicate the presence of body filler (bondo) used to smooth out collision dents.",
      "Revio inspectors measure every fender, pillar, door, roof, and quarter panel to ensure you never unknowingly purchase an accident-damaged car."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1200&q=80",
    tags: ["Paint depth", "Accident detection", "Body filler", "Micrometers"],
    featured: false
  },
  {
    slug: "total-cost-ownership",
    title: "Total Cost of Vehicle Ownership in Namibia",
    category: "Ownership & Costs",
    summary: "Calculate the real costs of driving in Namibia: fuel, annual insurance, NaTIS licensing, tyre wear, and scheduled servicing.",
    content: [
      "The purchase price of a vehicle is only a fraction of its total cost. In Namibia, ongoing running expenses play a major role in your financial comfort.",
      "Fuel is typically the largest running expense. Driving 25,000 km annually in a bakkie consuming 9.5 L/100km at N$ 23.50/L equates to over N$ 55,000 per year in fuel alone.",
      "Comprehensive insurance generally costs 4.5% to 6.0% of the vehicle's market value annually, depending on driver profile and vehicle risk category.",
      "Gravel road driving accelerates tyre wear. High-quality all-terrain tyres (e.g. BFGoodrich, Cooper, Bridgestone) last 60,000 to 80,000 km and cost between N$ 12,000 and N$ 18,000 per set of four."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1200&q=80",
    tags: ["Total cost of ownership", "Namibia fuel", "Insurance costs", "Tyres"],
    featured: false
  },
  {
    slug: "vehicle-insurance",
    title: "Vehicle Insurance in Namibia: Cover Types & Claims",
    category: "Ownership & Costs",
    summary: "Understand Comprehensive vs Third Party insurance, gravel road excess clauses, windscreen cover, and cross-border SASRIA equivalents.",
    content: [
      "Securing the right motor insurance policy in Namibia protects your asset against high-risk factors including wildlife collisions, gravel road rollovers, and flash flooding.",
      "Comprehensive insurance covers accidental damage, theft, hijacking, fire, and third-party liabilities. It is mandatory for any vehicle financed through a bank.",
      "Check your policy's gravel road excess clause. Many insurers apply a higher basic excess if an accident occurs on unpaved gravel roads or in remote national parks.",
      "Ensure your policy includes windscreen cover with zero excess, as Namibian gravel highways cause frequent windscreen chipping from passing road trains and trucks."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80",
    tags: ["Car insurance", "Gravel road excess", "Windscreen cover", "Namibia claims"],
    featured: false
  },
  {
    slug: "registration-transfer",
    title: "NaTIS Vehicle Registration & Transfer Process in Namibia",
    category: "Ownership & Costs",
    summary: "Step-by-step procedure for roadworthy certificates, police clearance, NaTIS change of ownership, and transfer fee calculations.",
    content: [
      "Transferring vehicle ownership in Namibia requires completing statutory procedures with NaTIS and the Namibian Police.",
      "Step 1: Obtain a Roadworthy Certificate (Form CRW) from an authorized vehicle testing station. This confirms roadworthiness and safety compliance.",
      "Step 2: Obtain Police Clearance (Form RPC) from the Namibian Police to verify that the vehicle is not stolen and that engine/chassis numbers match international databases.",
      "Step 3: Submit the Application for Registration and Licensing (Form NVR), original NaTIS certificate (blue paper), buyer/seller IDs, and payment of statutory transfer duties."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80",
    tags: ["NaTIS transfer", "Police clearance", "Roadworthy CRW", "Vehicle registration"],
    featured: false
  },
  {
    slug: "import-guide",
    title: "Importing a Vehicle into Namibia: Customs & Duties",
    category: "Ownership & Costs",
    summary: "Everything you need to know about NamRA customs duties, SACU imports from South Africa, environmental levies, and homologation.",
    content: [
      "Importing vehicles into Namibia—particularly from South Africa (SACU) or overseas (Japan/UK via Walvis Bay)—is subject to strict NamRA regulations.",
      "Vehicles imported from South Africa within the Southern African Customs Union (SACU) are exempt from customs duty but subject to 15% Namibian Import VAT based on customs value.",
      "Importing used vehicles older than 8 years from non-SACU countries is strictly restricted under Namibian trade legislation to prevent dumping of unroadworthy vehicles.",
      "After customs clearance through an accredited clearing agent, the vehicle must undergo microdot verification, police clearance, and NaTIS registration."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80",
    tags: ["NamRA customs", "Vehicle import", "SACU", "Walvis Bay clearance"],
    featured: false
  },
  {
    slug: "oil-change-guide",
    title: "Engine Oil Changes: When, Why & Recommended Specs",
    category: "Maintenance",
    summary: "Why dusty Namibian conditions require severe service oil intervals, synthetic vs mineral formulations, and viscosity ratings.",
    content: [
      "Engine oil is the lifeblood of your vehicle. In Namibia's hot and dusty environment, regular oil changes are critical to engine longevity.",
      "Under severe driving conditions—defined as frequent gravel road travel, desert heat exceeding 35°C, or towing—oil change intervals should be shortened to 7,500 km or 6 months.",
      "Always use full synthetic oil matching your manufacturer's specific viscosity (e.g. 5W-30, 5W-40, or 15W-40 for heavy-duty diesel).",
      "Never replace engine oil without fitting a genuine OEM oil filter. Cheap aftermarket filters can collapse internally under high pressure."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
    tags: ["Oil change", "Severe service", "Synthetic oil", "Filter replacement"],
    featured: false
  },
  {
    slug: "tyre-care",
    title: "Tyre Care, Pressure & Rotation for Namibian Roads",
    category: "Maintenance",
    summary: "Prevent punctures and sidewall delamination on harsh gravel roads with correct tyre pressures, rotation patterns, and heat management.",
    content: [
      "Tyres are your vehicle's only contact with the road. Namibian roads demand proactive tyre management to prevent blowouts and premature wear.",
      "On tar highways, adhere to the manufacturer's recommended cold tyre pressure (typically 2.2 to 2.4 bar). On rough gravel roads, dropping pressure to 1.8–2.0 bar softens the ride and reduces puncture risk.",
      "Rotate your tyres every 10,000 km in a cross-pattern (including the full-size spare) to ensure uniform tread wear across all four corners.",
      "Inspect tyres weekly for sidewall cuts, embedded gravel stones, and uneven shoulder wear that indicates incorrect wheel alignment."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=1200&q=80",
    tags: ["Tyre pressure", "Gravel driving", "Rotation pattern", "Puncture prevention"],
    featured: false
  },
  {
    slug: "battery-care",
    title: "Car Battery Maintenance & Extreme Heat Tips",
    category: "Maintenance",
    summary: "How high ambient temperatures accelerate battery electrolyte degradation and how to maximize battery life in Namibia.",
    content: [
      "Extreme heat in Namibia degrades car batteries far faster than cold weather, causing internal electrolyte evaporation and grid corrosion.",
      "The average automotive battery lifespan in Windhoek and northern Namibia is 2 to 3 years. Sealed AGM (Absorbent Glass Mat) batteries offer superior heat resistance for modern start-stop vehicles.",
      "Keep battery terminals clean and coated with petroleum jelly or terminal protector spray to prevent corrosive acid buildup.",
      "Have your alternator charging voltage tested during every service. Overcharging in high ambient temperatures will quickly destroy a good battery."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1200&q=80",
    tags: ["Battery care", "Heat degradation", "AGM battery", "Alternator check"],
    featured: false
  },
  {
    slug: "brake-maintenance",
    title: "Brake System Overview: Pads, Discs & Fluid Safety",
    category: "Maintenance",
    summary: "Detecting brake fade, disc warping from high-speed stops, and when to flush hygroscopic DOT4 brake fluid.",
    content: [
      "Your vehicle's braking system is vital for emergency stops when encountering unexpected wildlife or road hazards on Namibian highways.",
      "Brake pads should be replaced when friction material wears down to 3mm remaining thickness. Worn pads increase stopping distance and cause expensive brake disc scoring.",
      "Brake fluid is hygroscopic—it naturally absorbs moisture from the atmosphere over time, lowering its boiling point and causing dangerous brake pedal fade during mountain pass descents.",
      "Flush and replace your DOT4 brake fluid every 2 years or 40,000 km to maintain maximum braking hydraulic pressure."
    ].join("\n\n"),
    cover_image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
    tags: ["Brake maintenance", "Brake fluid flush", "Pad wear", "Mountain pass safety"],
    featured: false
  }
];

async function seedArticles() {
  console.log(`Seeding ${ARTICLES.length} articles into blog_posts table...`);
  let successCount = 0;

  for (const art of ARTICLES) {
    const payload = {
      title: art.title,
      slug: art.slug,
      category: art.category,
      author: "Revio Automotive Intelligence",
      cover_image: art.cover_image,
      summary: art.summary,
      content: art.content,
      tags: art.tags,
      published: true,
      featured: art.featured,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('blog_posts')
      .upsert(payload, { onConflict: 'slug' })
      .select('id, title, slug');

    if (error) {
      console.error(`Error inserting ${art.slug}:`, error.message);
    } else {
      successCount++;
      console.log(`[${successCount}/${ARTICLES.length}] Seeded: ${art.title}`);
    }
  }

  console.log(`Seeding completed! ${successCount} articles successfully placed in blog_posts table.`);
}

seedArticles().then(() => process.exit(0)).catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
