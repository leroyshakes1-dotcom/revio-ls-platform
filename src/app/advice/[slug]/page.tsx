import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Share2,
} from "lucide-react";
import { Metadata } from "next";
import { supabase } from "@/lib/supabase";

interface ArticleData {
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string[];
  keyTakeaways: string[];
}

const ARTICLES_DATABASE: Record<string, ArticleData> = {
  "buy-used-car-namibia": {
    title: "How to Buy a Used Car in Namibia: The Complete Guide",
    category: "Buying Guides",
    readTime: "8 min",
    summary: "Navigating the Namibian used car market requires attention to NaTIS documentation, desert climate wear, import duties, and dealership certification.",
    content: [
      "Buying a used vehicle in Windhoek, Swakopmund, or northern Namibia comes with unique challenges, including extreme climate conditions, gravel road chassis stress, and NaTIS registration verification.",
      "First, always request a full NaTIS registration certificate (blue document) and ensure the seller's ID matches the registered owner. Verify that there are no outstanding traffic fines or financial encumbrances registered against the vehicle.",
      "Second, inspect the vehicle's underside for chassis rust if the car spent time along coastal towns like Swakopmund or Walvis Bay. Coastal salt fog severely accelerates undercarriage corrosion.",
      "Finally, insist on a 150-point Revio technical inspection report. A certified inspection tests engine cylinder compression, transmission fluid condition, and original paint thickness to detect past accident repairs."
    ],
    keyTakeaways: [
      "Always verify NaTIS blue paper and seller identification",
      "Check coastal vehicles (Swakopmund/Walvis Bay) for undercarriage rust",
      "Demand a Revio 150-point diagnostic report before making an offer",
      "Calculate total ownership costs including high-temperature coolant & filter servicing"
    ]
  },
  "new-vs-used": {
    title: "New vs Used Cars in Namibia: What's Right For You?",
    category: "Buying Guides",
    readTime: "6 min",
    summary: "Compare the total cost of ownership, warranty protections, depreciation curves, and resale values for new vs pre-owned vehicles in Namibia.",
    content: [
      "Choosing between a brand-new vehicle and a certified pre-owned model in Namibia is primarily an equation of depreciation versus warranty peace of mind.",
      "Brand new vehicles lose 15% to 20% of their value in the first year alone. However, they come with comprehensive manufacturer service plans and factory warranties covering critical powertrain components.",
      "Certified pre-owned vehicles between 2 and 4 years old offer the sweet spot of value. The initial steep depreciation hit has been absorbed by the previous owner, yet the car has plenty of reliable lifespan left.",
      "For rough Namibian terrain, proven platforms like the Toyota Hilux or Land Cruiser retain exceptionally strong residual value, making a 2-year-old certified model one of the smartest investments in the country."
    ],
    keyTakeaways: [
      "New cars lose 15-20% value in year one",
      "2-4 year old certified vehicles represent maximum financial efficiency",
      "Popular 4x4s in Namibia retain up to 75% residual value after 3 years",
      "Always verify if existing manufacturer service plans remain transferable"
    ]
  },
  "petrol-vs-diesel": {
    title: "Petrol vs Diesel in Namibia: Pros & Cons",
    category: "Buying Guides",
    readTime: "5 min",
    summary: "Analyze fuel consumption, high-sulphur diesel considerations, towing torque, and long-distance overland capabilities across Namibia.",
    content: [
      "When traversing thousands of kilometers across Namibian highways, gravel tracks, and desert trails, your choice of fuel makes a huge operational difference.",
      "Diesel engines provide superior low-end torque for heavy towing and sand dune driving, coupled with approximately 25% to 30% better fuel economy on long highway journeys between towns.",
      "However, modern turbo-diesel engines require 50ppm low-sulphur diesel and strict fuel filter replacement cycles to protect expensive common-rail injectors and high-pressure pumps.",
      "Naturally aspirated petrol engines are simpler to maintain, suffer fewer issues with variable fuel quality in remote rural areas, and have lower repair costs when out of warranty."
    ],
    keyTakeaways: [
      "Diesel offers 25-30% better fuel range on long Namibian highway stretches",
      "Always use 50ppm diesel where available to protect common-rail injectors",
      "Petrol engines have simpler maintenance requirements in remote regions",
      "Diesel retains higher resale demand for bakkies and 4x4 SUVs in Namibia"
    ]
  },
  "vehicle-finance-guide": {
    title: "Understanding Vehicle Finance in Namibia",
    category: "Buying Guides",
    readTime: "7 min",
    summary: "A practical guide to Namibian prime interest rates, deposit strategies, balloon payments, and bank pre-approval requirements.",
    content: [
      "Vehicle asset finance in Namibia is governed by Bank of Namibia regulations, with commercial banks like Standard Bank, FNB Namibia, Bank Windhoek, and Nedbank offering installment sale agreements.",
      "Interest rates are typically pegged to the prime lending rate (averaging ~11.0% to 12.5%). Putting down a 10% to 20% deposit substantially reduces your monthly installment and total interest paid over 54 to 72 months.",
      "Balloon payments can reduce your monthly installment, but come with a lump-sum liability at the end of the term. We advise against balloon payments higher than 20% to prevent negative equity.",
      "Pre-approval gives you strong bargaining power with dealerships. Gather 3 months of bank statements, latest payslips, and proof of residence before negotiating."
    ],
    keyTakeaways: [
      "Aim for a minimum 10% deposit to avoid negative equity",
      "Keep monthly vehicle payments below 25% of your gross monthly income",
      "Exercise caution with balloon payments exceeding 20%",
      "Get pre-approved with your bank before visiting dealership showrooms"
    ]
  },
  "pre-purchase-checklist": {
    title: "What to Check Before Buying a Used Car: 20-Point Checklist",
    category: "Buying Guides",
    readTime: "10 min",
    summary: "The essential physical, mechanical, and documentation checklist to conduct before transferring funds for any private or dealership car.",
    content: [
      "Before committing to a vehicle purchase, a structured inspection process is essential to avoid costly surprises.",
      "Check 1: Documentation. Verify the NaTIS blue certificate, license disc expiry date, police clearance status, and VIN stamp on the chassis rail.",
      "Check 2: Exterior & Paint. Look for uneven panel gaps, overspray on rubber trim, and mismatching orange peel textures that signify past structural repairs.",
      "Check 3: Under the Hood. Inspect for oil leaks around the valve cover, milky coolant indicating a blown head gasket, and brittle cooling hoses.",
      "Check 4: Test Drive. Test cold start behavior, steering wheel vibrations at 100 km/h, braking straightness, and 4x4 low-range engagement."
    ],
    keyTakeaways: [
      "Match the physical chassis VIN number with the NaTIS document",
      "Perform a cold engine start to detect timing chain or injector smoke issues",
      "Test all 4x4 high and low range transfer case modes on gravel",
      "Verify that the air conditioning delivers ice-cold air under load"
    ]
  },
  "scam-warning-signs": {
    title: "Common Vehicle Scam Warning Signs in Namibia",
    category: "Buying Guides",
    readTime: "5 min",
    summary: "Protect yourself from cloned registration papers, phantom online sellers, escrow payment scams, and tampered odometers.",
    content: [
      "As digital vehicle marketplaces grow in Namibia, fraudulent sellers exploit buyers through fake listings and deposit requests.",
      "Warning Sign 1: Unrealistic Pricing. If a late-model Toyota Hilux or Fortuner is listed at 50% below market value with an urgent overseas seller story, it is almost certainly a scam.",
      "Warning Sign 2: Deposit Demands. Never transfer an EFT holding deposit before physically inspecting the vehicle and meeting the seller at a secure, public location or verified dealership.",
      "Warning Sign 3: Digital Paperwork Only. Always insist on seeing original, physical NaTIS blue papers and verifying them with the local NaTIS registering authority."
    ],
    keyTakeaways: [
      "Never pay a holding fee or deposit without viewing the vehicle in person",
      "Beware of sellers claiming to be out of the country requiring courier delivery",
      "Verify NaTIS paperwork directly with registering authorities",
      "Use Revio verified escrow and certified dealer networks for peace of mind"
    ]
  },
  "how-inspection-works": {
    title: "How Revio's 150-Point Inspection Works",
    category: "Inspection & Condition",
    readTime: "6 min",
    summary: "Behind the scenes of Revio's mobile diagnostic inspection: paint depth ultrasonics, OBD-II telemetry scans, and mechanical road testing.",
    content: [
      "Revio's 150-point diagnostic inspection provides uncompromising mechanical and structural transparency for vehicle buyers in Namibia.",
      "Our certified master inspectors use digital ultrasonic coating gauges across 24 exterior body panels to verify factory paint thickness (100–120 µm) and uncover hidden body filler.",
      "An advanced OBD-II computer diagnostic scan queries every onboard ECU module, identifying active and pending fault codes, transmission slippage metrics, and verified odometer logs.",
      "Finally, the vehicle undergoes a rigorous 15-minute road test and 4x4 drivetrain evaluation, resulting in an objective digital scorecard and condition certification."
    ],
    keyTakeaways: [
      "24-point ultrasonic paint thickness scan detects hidden accident repairs",
      "Full ECU diagnostic scan checks engine, transmission, ABS, and airbag health",
      "Chassis, suspension, brake pad, and tire tread depth millimeter measurements",
      "Comprehensive digital certificate with instant shareable link"
    ]
  },
  "deal-score-explained": {
    title: "Understanding the Revio Deal Score™ System",
    category: "Inspection & Condition",
    readTime: "4 min",
    summary: "Learn how Revio's automated valuation engine analyzes live Namibian market prices, mileage decay, service history, and inspection results.",
    content: [
      "The Revio Deal Score™ is an algorithmic rating from 0 to 10 that provides instant market transparency for vehicle buyers and sellers in Namibia.",
      "Our valuation engine calculates real-time price deviation against historical sales of identical makes and models across Windhoek and coastal dealerships.",
      "Weights are assigned to 4 key pillars: Market Price Delta (40%), Physical Inspection Rating (20%), Service Logbook Verification (20%), and Mileage vs Age Ratio (20%).",
      "A Deal Score above 9.0 indicates an exceptional value vehicle with verified mechanical backing and low ownership risk."
    ],
    keyTakeaways: [
      "Score 9.0+: Instant Buy Candidate with exceptional market value",
      "Score 7.5 - 8.9: Solid Buy with fair pricing and verified history",
      "Score <7.0: Above market price or requires mechanical re-inspection"
    ]
  },
  "reading-inspection-report": {
    title: "How to Read & Interpret a Revio Inspection Report",
    category: "Inspection & Condition",
    readTime: "5 min",
    summary: "A step-by-step breakdown of condition grades, mechanical scores, wear indicators, and diagnostic telemetry findings.",
    content: [
      "Every Revio 150-point inspection report is designed to give you instant clarity on a vehicle's mechanical and aesthetic condition.",
      "The report begins with the Overall Score (out of 100) and Condition Tier (Platinum, Gold, or Silver), followed by categorical scores for Mechanical, Exterior, Interior, and Electrical systems.",
      "Pay close attention to the Diagnostic Code section. A clean scan confirms that all engine sensors, catalytic converters, and transmission controllers are functioning within OEM tolerances.",
      "The report also includes millimeter measurements for remaining brake pad thickness and tire tread depth, allowing you to budget for upcoming maintenance."
    ],
    keyTakeaways: [
      "Platinum: Mint condition with original factory paint and full dealer history",
      "Gold: Minor cosmetic wear, mechanically sound with zero major faults",
      "Silver: Roadworthy and budget-friendly with documented wear items",
      "Review brake pad and tire tread percentages for upcoming maintenance costs"
    ]
  },
  "paint-thickness": {
    title: "Paint Thickness Testing Explained: Spotting Hidden Damage",
    category: "Inspection & Condition",
    readTime: "4 min",
    summary: "How ultrasonic digital paint gauges detect body filler, panel replacements, and structural collision repairs.",
    content: [
      "Cosmetic vehicle resprays frequently conceal heavy structural accident damage. Digital paint depth testing is the most reliable way to uncover the truth.",
      "Original factory automotive paint on most Japanese, German, and European vehicles measures between 90 and 130 micrometers (µm).",
      "If a reading exceeds 200 µm, the panel has undergone repainting. Readings above 500 µm indicate the presence of body filler (bondo) used to smooth out collision dents.",
      "Revio inspectors measure every fender, pillar, door, roof, and quarter panel to ensure you never unknowingly purchase an accident-damaged car."
    ],
    keyTakeaways: [
      "Factory OEM paint thickness ranges between 90 and 130 µm",
      "Readings between 180 and 300 µm indicate cosmetic respraying",
      "Readings above 500 µm confirm body filler and past collision repair",
      "A pillar or roof reading variation indicates severe structural rollover risk"
    ]
  },
  "total-cost-ownership": {
    title: "Total Cost of Vehicle Ownership in Namibia",
    category: "Ownership & Costs",
    readTime: "9 min",
    summary: "Calculate the real costs of driving in Namibia: fuel, annual insurance, NaTIS licensing, tyre wear, and scheduled servicing.",
    content: [
      "The purchase price of a vehicle is only a fraction of its total cost. In Namibia, ongoing running expenses play a major role in your financial comfort.",
      "Fuel is typically the largest running expense. Driving 25,000 km annually in a bakkie consuming 9.5 L/100km at N$ 23.50/L equates to over N$ 55,000 per year in fuel alone.",
      "Comprehensive insurance generally costs 4.5% to 6.0% of the vehicle's market value annually, depending on driver profile and vehicle risk category.",
      "Gravel road driving accelerates tyre wear. High-quality all-terrain tyres (e.g. BFGoodrich, Cooper, Bridgestone) last 60,000 to 80,000 km and cost between N$ 12,000 and N$ 18,000 per set of four."
    ],
    keyTakeaways: [
      "Annual fuel costs frequently exceed 10% of vehicle retail value",
      "Budget 5% of vehicle value per year for comprehensive insurance",
      "Factor in All-Terrain tyre replacements every 60,000 km on gravel routes",
      "Maintain a 6-month emergency maintenance reserve fund"
    ]
  },
  "vehicle-insurance": {
    title: "Vehicle Insurance in Namibia: Cover Types & Claims",
    category: "Ownership & Costs",
    readTime: "7 min",
    summary: "Understand Comprehensive vs Third Party insurance, gravel road excess clauses, windscreen cover, and cross-border SASRIA equivalents.",
    content: [
      "Securing the right motor insurance policy in Namibia protects your asset against high-risk factors including wildlife collisions, gravel road rollovers, and flash flooding.",
      "Comprehensive insurance covers accidental damage, theft, hijacking, fire, and third-party liabilities. It is mandatory for any vehicle financed through a bank.",
      "Check your policy's gravel road excess clause. Many insurers apply a higher basic excess if an accident occurs on unpaved gravel roads or in remote national parks.",
      "Ensure your policy includes windscreen cover with zero excess, as Namibian gravel highways cause frequent windscreen chipping from passing road trains and trucks."
    ],
    keyTakeaways: [
      "Comprehensive cover is required for all bank-financed vehicles",
      "Confirm specific gravel road excess percentages before remote trips",
      "Ensure windscreen and tyre damage extensions are included",
      "Verify cross-border cover (e.g. South Africa, Botswana) if traveling internationally"
    ]
  },
  "registration-transfer": {
    title: "NaTIS Vehicle Registration & Transfer Process in Namibia",
    category: "Ownership & Costs",
    readTime: "6 min",
    summary: "Step-by-step procedure for roadworthy certificates, police clearance, NaTIS change of ownership, and transfer fee calculations.",
    content: [
      "Transferring vehicle ownership in Namibia requires completing statutory procedures with NaTIS and the Namibian Police.",
      "Step 1: Obtain a Roadworthy Certificate (Form CRW) from an authorized vehicle testing station. This confirms roadworthiness and safety compliance.",
      "Step 2: Obtain Police Clearance (Form RPC) from the Namibian Police to verify that the vehicle is not stolen and that engine/chassis numbers match international databases.",
      "Step 3: Submit the Application for Registration and Licensing (Form NVR), original NaTIS certificate (blue paper), buyer/seller IDs, and payment of statutory transfer duties."
    ],
    keyTakeaways: [
      "Roadworthy certificates are valid for 21 days from date of test",
      "Police clearance requires physical inspection of engine and chassis numbers",
      "Both buyer and seller must sign the blue NaTIS change-of-ownership slip",
      "Transfer fees depend on vehicle tare weight and licensing category"
    ]
  },
  "import-guide": {
    title: "Importing a Vehicle into Namibia: Customs & Duties",
    category: "Ownership & Costs",
    readTime: "8 min",
    summary: "Everything you need to know about NamRA customs duties, SACU imports from South Africa, environmental levies, and homologation.",
    content: [
      "Importing vehicles into Namibia—particularly from South Africa (SACU) or overseas (Japan/UK via Walvis Bay)—is subject to strict NamRA regulations.",
      "Vehicles imported from South Africa within the Southern African Customs Union (SACU) are exempt from customs duty but subject to 15% Namibian Import VAT based on customs value.",
      "Importing used vehicles older than 8 years from non-SACU countries is strictly restricted under Namibian trade legislation to prevent dumping of unroadworthy vehicles.",
      "After customs clearance through an accredited clearing agent, the vehicle must undergo microdot verification, police clearance, and NaTIS registration."
    ],
    keyTakeaways: [
      "SACU imports (South Africa) incur 15% Import VAT but zero customs duty",
      "Non-SACU used vehicle imports are subject to the 8-year age restriction rule",
      "Always use an accredited customs clearing agent at border posts or Walvis Bay harbor",
      "Ensure microdot certificate and SAPS export clearance are obtained before import"
    ]
  },
  "oil-change-guide": {
    title: "Engine Oil Changes: When, Why & Recommended Specs",
    category: "Maintenance",
    readTime: "5 min",
    summary: "Why dusty Namibian conditions require severe service oil intervals, synthetic vs mineral formulations, and viscosity ratings.",
    content: [
      "Engine oil is the lifeblood of your vehicle. In Namibia's hot and dusty environment, regular oil changes are critical to engine longevity.",
      "Under severe driving conditions—defined as frequent gravel road travel, desert heat exceeding 35°C, or towing—oil change intervals should be shortened to 7,500 km or 6 months.",
      "Always use full synthetic oil matching your manufacturer's specific viscosity (e.g. 5W-30, 5W-40, or 15W-40 for heavy-duty diesel).",
      "Never replace engine oil without fitting a genuine OEM oil filter. Cheap aftermarket filters can collapse internally under high pressure."
    ],
    keyTakeaways: [
      "Change oil every 7,500 km or 6 months if driving frequently on gravel roads",
      "Use full synthetic oil for superior thermal stability in Namibian desert heat",
      "Always replace the oil filter alongside fresh engine oil",
      "Regularly inspect the engine air filter in dusty conditions"
    ]
  },
  "tyre-care": {
    title: "Tyre Care, Pressure & Rotation for Namibian Roads",
    category: "Maintenance",
    readTime: "4 min",
    summary: "Prevent punctures and sidewall delamination on harsh gravel roads with correct tyre pressures, rotation patterns, and heat management.",
    content: [
      "Tyres are your vehicle's only contact with the road. Namibian roads demand proactive tyre management to prevent blowouts and premature wear.",
      "On tar highways, adhere to the manufacturer's recommended cold tyre pressure (typically 2.2 to 2.4 bar). On rough gravel roads, dropping pressure to 1.8–2.0 bar softens the ride and reduces puncture risk.",
      "Rotate your tyres every 10,000 km in a cross-pattern (including the full-size spare) to ensure uniform tread wear across all four corners.",
      "Inspect tyres weekly for sidewall cuts, embedded gravel stones, and uneven shoulder wear that indicates incorrect wheel alignment."
    ],
    keyTakeaways: [
      "Adjust tyre pressures when transitioning from tar highways to gravel roads",
      "Rotate all 5 tyres (including spare) every 10,000 km",
      "Perform wheel alignment and balancing every 15,000 km",
      "Never embark on long overland trips without a working tyre compressor and plug kit"
    ]
  },
  "battery-care": {
    title: "Car Battery Maintenance & Extreme Heat Tips",
    category: "Maintenance",
    readTime: "4 min",
    summary: "How high ambient temperatures accelerate battery electrolyte degradation and how to maximize battery life in Namibia.",
    content: [
      "Extreme heat in Namibia degrades car batteries far faster than cold weather, causing internal electrolyte evaporation and grid corrosion.",
      "The average automotive battery lifespan in Windhoek and northern Namibia is 2 to 3 years. Sealed AGM (Absorbent Glass Mat) batteries offer superior heat resistance for modern start-stop vehicles.",
      "Keep battery terminals clean and coated with petroleum jelly or terminal protector spray to prevent corrosive acid buildup.",
      "Have your alternator charging voltage tested during every service. Overcharging in high ambient temperatures will quickly destroy a good battery."
    ],
    keyTakeaways: [
      "Expect a 2-3 year battery lifespan in hot Namibian climates",
      "Check battery terminals for white acidic corrosion buildup",
      "Verify alternator charging output is between 13.8V and 14.4V",
      "Consider heavy-duty AGM batteries for dual-battery overland setups"
    ]
  },
  "brake-maintenance": {
    title: "Brake System Overview: Pads, Discs & Fluid Safety",
    category: "Maintenance",
    readTime: "6 min",
    summary: "Detecting brake fade, disc warping from high-speed stops, and when to flush hygroscopic DOT4 brake fluid.",
    content: [
      "Your vehicle's braking system is vital for emergency stops when encountering unexpected wildlife or road hazards on Namibian highways.",
      "Brake pads should be replaced when friction material wears down to 3mm remaining thickness. Worn pads increase stopping distance and cause expensive brake disc scoring.",
      "Brake fluid is hygroscopic—it naturally absorbs moisture from the atmosphere over time, lowering its boiling point and causing dangerous brake pedal fade during mountain pass descents.",
      "Flush and replace your DOT4 brake fluid every 2 years or 40,000 km to maintain maximum braking hydraulic pressure."
    ],
    keyTakeaways: [
      "Replace brake pads before they reach 3mm minimum thickness",
      "Flush brake fluid every 2 years to prevent moisture contamination and brake fade",
      "Inspect brake discs for grooving, lip wear, and heat discoloration",
      "Use engine braking when descending steep mountain passes like Spreetshoogte"
    ]
  }
};

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = params?.slug || "buy-used-car-namibia";

  try {
    const { data: dbPost } = await supabase
      .from("blog_posts")
      .select("title, summary")
      .eq("slug", slug)
      .single();

    if (dbPost) {
      return {
        title: `${dbPost.title} | Revio Namibia Advice Hub`,
        description: dbPost.summary || "Expert automotive advice from Revio Namibia.",
      };
    }
  } catch {}

  const article = ARTICLES_DATABASE[slug] || ARTICLES_DATABASE["buy-used-car-namibia"];
  return {
    title: `${article.title} | Revio Namibia Advice Hub`,
    description: article.summary,
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const slug = params?.slug || "buy-used-car-namibia";

  let article: ArticleData | null = null;

  // 1. Query live Supabase blog_posts table first so CMS updates reflect immediately
  try {
    const { data: dbPost } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .single();

    if (dbPost) {
      article = {
        title: dbPost.title || "Automotive Advice Article",
        category: dbPost.category || "Buying Guides",
        readTime: "6 min",
        summary: dbPost.summary || dbPost.excerpt || "Expert advice and guide from the Revio automotive intelligence team in Windhoek.",
        content: typeof dbPost.content === "string" ? dbPost.content.split("\n\n") : (Array.isArray(dbPost.content) ? dbPost.content : [String(dbPost.content || "")]),
        keyTakeaways: Array.isArray(dbPost.tags) && dbPost.tags.length > 0 ? dbPost.tags : [
          "Verified expert automotive advice for Namibian car owners",
          "Backed by Revio 150-point diagnostic inspection standards",
          "Consult with a Revio specialist for personalized guidance"
        ]
      };
    }
  } catch (err) {
    console.warn("Supabase blog_posts lookup warning:", err);
  }

  // 2. Fallback to static ARTICLES_DATABASE if not found or DB offline
  if (!article) {
    article = ARTICLES_DATABASE[slug] || null;
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5 font-sans">
        <h2 className="text-2xl font-black text-white font-heading uppercase">Article Not Found</h2>
        <p className="text-xs text-zinc-400">The guide you are looking for may have been moved or updated.</p>
        <Link
          href="/advice"
          className="inline-flex items-center gap-2 px-6 py-3 btn-revio text-white font-bold text-xs rounded-xl shadow-ambient-glow"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Advice Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left font-sans">
      <Link
        href="/advice"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-revio-orange transition-colors font-heading uppercase"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Advice & News Hub
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <span className="px-3 py-1 rounded-full bg-revio-orange/15 border border-revio-orange/30 text-revio-orange font-black text-[10px] uppercase tracking-wider flex items-center gap-1 font-heading">
            <BookOpen className="w-3.5 h-3.5" />
            {article.category}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
            <Clock className="w-4 h-4 text-zinc-500" /> {article.readTime} reading time
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight font-heading uppercase">
          {article.title}
        </h1>

        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed border-l-2 border-revio-orange pl-4 italic">
          {article.summary}
        </p>
      </div>

      {/* Key Takeaways Card */}
      {article.keyTakeaways && article.keyTakeaways.length > 0 && (
        <div className="p-6 bg-[#1E2530] border border-revio-orange/30 rounded-3xl space-y-3 shadow-xl">
          <h3 className="text-xs font-black text-revio-orange uppercase tracking-wider flex items-center gap-2 font-heading">
            <Lightbulb className="w-4 h-4" /> Key Takeaways for Namibian Drivers
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-zinc-200 font-medium">
            {article.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-[#12161F] p-3 rounded-2xl border border-[#2D3748]">
                <CheckCircle2 className="w-4 h-4 text-revio-orange flex-shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Article Content */}
      <div className="p-6 sm:p-10 bg-[#1E2530] border border-[#2D3748] rounded-3xl space-y-6 text-zinc-200 text-sm leading-relaxed shadow-xl">
        {article.content.map((paragraph, idx) => (
          <p key={idx} className="leading-relaxed">{paragraph}</p>
        ))}
      </div>

      {/* Next Steps CTA */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-orange-950/40 via-[#1E2530] to-[#1E2530] border border-revio-orange/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-1">
          <h3 className="text-lg font-black text-white font-heading uppercase">Need Personal Guidance?</h3>
          <p className="text-xs text-zinc-300">Browse verified 150-point inspected listings or book an expert diagnostic inspection.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/marketplace"
            className="px-5 py-3 rounded-xl btn-revio text-white font-black text-xs uppercase font-heading tracking-wider shadow-ambient-glow transition-all flex items-center gap-1.5"
          >
            Browse Verified Vehicles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
