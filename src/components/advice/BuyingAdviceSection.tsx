"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, AlertTriangle, ShieldCheck, Landmark, ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

const DEFAULT_ADVICE = [
  {
    title: "1. Always Request a 150-Point Paint & ECU Diagnostic",
    desc: "Cosmetic re-sprays often hide chassis damage from past accidents. Ensure your vehicle has verified OEM paint thickness (100-120 µm) and zero stored fault codes.",
    slug: "how-inspection-works",
    icon: <ShieldCheck className="w-5 h-5 text-revio-orange flex-shrink-0" />,
  },
  {
    title: "2. Understand Namibian Financing Terms (11% Benchmark)",
    desc: "Standard prime interest rates in Namibia average 11.0%. Calculate deposit offsets (minimum 10% recommended) to keep monthly installments under 25% of gross income.",
    slug: "vehicle-finance-guide",
    icon: <Landmark className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
  },
  {
    title: "3. Evaluate Resale Telemetry & Desert Suitability",
    desc: "4x4 vehicles like the Toyota Land Cruiser and Hilux retain up to 75% residual value after 3 years in Namibia compared to imported luxury sedans.",
    slug: "buy-used-car-namibia",
    icon: <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />,
  },
  {
    title: "4. Verify Full Dealer Logbook Records",
    desc: "Never accept unverified stamped logbooks. Revio cross-references service history with official Namibian dealer franchises.",
    slug: "pre-purchase-checklist",
    icon: <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
  },
];

export default function BuyingAdviceSection() {
  const [items, setItems] = useState<any[]>(DEFAULT_ADVICE);

  useEffect(() => {
    async function loadAdvisory() {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("id, title, slug, summary, category, featured, created_at")
          .eq("published", true)
          .order("featured", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(4);

        if (!error && data && data.length > 0) {
          const mapped = data.map((post, idx) => ({
            title: `${idx + 1}. ${post.title}`,
            desc: post.summary || "Expert advisory guidance from the Revio automotive intelligence team in Windhoek.",
            slug: post.slug,
            category: post.category || "Buying Guides",
            icon: idx % 4 === 0 ? <ShieldCheck className="w-5 h-5 text-revio-orange flex-shrink-0" /> :
                  idx % 4 === 1 ? <Landmark className="w-5 h-5 text-emerald-600 flex-shrink-0" /> :
                  idx % 4 === 2 ? <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" /> :
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          }));
          setItems(mapped);
        }
      } catch (err) {
        // Fall back gracefully to DEFAULT_ADVICE
      }
    }
    loadAdvisory();
  }, []);

  return (
    <section className="bg-[#1E2530] border border-[#3A4556] rounded-3xl p-6 sm:p-8 shadow-2xl text-left space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3A4556] pb-4">
        <div>
          <span className="text-xs font-black text-revio-orange uppercase font-heading tracking-wider block">
            Revio Advisory Hub
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-heading tracking-wide flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-revio-orange" />
            EXPERT AUTOMOTIVE BUYING & FINANCING GUIDELINES
          </h2>
          <p className="text-xs text-zinc-300 mt-1">
            Professional advice compiled by Revio inspectors and financial advisors in Windhoek. Editable live via CMS.
          </p>
        </div>

        <Link
          href="/advice"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#12161F] hover:bg-revio-orange hover:text-white text-zinc-300 text-xs font-bold font-heading uppercase tracking-wider transition-colors w-full sm:w-fit justify-center border border-[#2D3748]"
        >
          Browse All Guides <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => (
          <Link
            key={idx}
            href={`/advice/${item.slug}`}
            className="p-5 rounded-2xl bg-[#12161F] hover:bg-[#161B24] border border-[#2D3748] hover:border-revio-orange/40 transition-all space-y-2 group block"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {item.icon}
                <h4 className="font-bold text-white text-sm group-hover:text-revio-orange transition-colors line-clamp-1">
                  {item.title}
                </h4>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-revio-orange group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2 pl-7">
              {item.desc}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
