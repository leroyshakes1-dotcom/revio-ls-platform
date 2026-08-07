"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Share2
} from "lucide-react";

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
  "pre-purchase-checklist": {
    title: "The Ultimate Pre-Purchase Used Car Checklist",
    category: "Buying Guides",
    readTime: "10 min",
    summary: "Step-by-step checklist for inspecting mechanical, electrical, and cosmetic components before finalizing a used vehicle purchase.",
    content: [
      "Before signing any sales agreement, conduct a comprehensive 5-step inspection including cold start test, transmission engagement, electrical accessory check, and chassis alignment.",
      "1. Cold Start Test: Ensure the engine is completely cold before starting. Watch for blue or white exhaust smoke, which indicates worn valve seals or blown head gaskets.",
      "2. Suspension & Steering: Test drive on gravel or uneven pavement to check for suspension knocking, worn shock absorbers, or steering wheel vibration.",
      "3. Fluid Inspection: Inspect engine oil color, transmission fluid clarity, and radiator coolant for oil contamination.",
      "4. Vehicle History: Cross-reference the odometer reading with service book stamps and NaTIS registration dates."
    ],
    keyTakeaways: [
      "Perform a cold start check to detect internal engine wear",
      "Verify VIN numbers match on engine bay plaque, chassis, and NaTIS paperwork",
      "Check tire wear patterns for suspension misalignment",
      "Test all air conditioning controls under Namibian desert heat"
    ]
  }
};

const DEFAULT_ARTICLE: ArticleData = {
  title: "Namibian Automotive Guide & Expert Advice",
  category: "Buying Guides",
  readTime: "5 min",
  summary: "Comprehensive automotive advice curated by Revio certified technicians and L.S Performance motoring editors.",
  content: [
    "Namibia's unique geographical expanse demands reliable, well-maintained vehicles capable of handling long distances between Windhoek, Swakopmund, Erongo, and the North.",
    "When evaluating any vehicle, prioritize regular servicing records, cooling system health, and proper tire tread depth suitable for gravel and tarmac roads.",
    "Revio Automotive provides full transparency with 150-point diagnostic reports, verified seller registration, and escrow-backed transaction support."
  ],
  keyTakeaways: [
    "Verify service history and authentic logbook stamps",
    "Check cooling system performance for Namibian climate conditions",
    "Book a Revio 150-point diagnostic inspection prior to purchase"
  ]
};

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const article = ARTICLES_DATABASE[slug] || DEFAULT_ARTICLE;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Navigation Back Link */}
      <Link
        href="/advice"
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Advice & Knowledge Hub
      </Link>

      {/* Article Header */}
      <div className="p-8 sm:p-10 rounded-3xl bg-dark-800 border border-zinc-800 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold uppercase tracking-wider">
            {article.category}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
            <Clock className="w-4 h-4 text-zinc-500" /> {article.readTime} reading time
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
          {article.title}
        </h1>

        <p className="text-sm text-zinc-300 leading-relaxed border-l-2 border-orange-500 pl-4 italic">
          {article.summary}
        </p>
      </div>

      {/* Key Takeaways Card */}
      <div className="p-6 bg-dark-900 border border-orange-500/30 rounded-2xl space-y-3">
        <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
          <Lightbulb className="w-4 h-4" /> Key Takeaways
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-200 font-medium">
          {article.keyTakeaways.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2 bg-dark-800 p-3 rounded-xl border border-zinc-800">
              <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Article Content */}
      <div className="p-8 bg-dark-800 border border-zinc-800 rounded-3xl space-y-6 text-zinc-300 text-sm leading-relaxed">
        {article.content.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {/* Next Steps CTA */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-orange-950/40 via-dark-800 to-dark-800 border border-orange-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white">Need Personal Guidance?</h3>
          <p className="text-xs text-zinc-400">Browse verified listings or book a 150-point inspection in Windhoek.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/marketplace"
            className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-ambient-glow transition-all flex items-center gap-1.5"
          >
            Browse Vehicles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
