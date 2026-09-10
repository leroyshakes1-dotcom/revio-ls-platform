"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Car, ShieldCheck, DollarSign, ArrowRight, Lightbulb } from "lucide-react";
import { supabase } from "@/lib/supabase";

const FALLBACK_GUIDES = [
  {
    category: "Buying Guides",
    color: "orange",
    articles: [
      { title: "How to Buy a Used Car in Namibia", slug: "buy-used-car-namibia", time: "8 min" },
      { title: "New vs Used: What's Right For You?", slug: "new-vs-used", time: "6 min" },
      { title: "Petrol vs Diesel: Pros & Cons", slug: "petrol-vs-diesel", time: "5 min" },
      { title: "Understanding Vehicle Finance", slug: "vehicle-finance-guide", time: "7 min" },
      { title: "What to Check Before Buying a Used Car", slug: "pre-purchase-checklist", time: "10 min" },
      { title: "Common Scam Warning Signs", slug: "scam-warning-signs", time: "5 min" },
    ],
  },
  {
    category: "Inspection & Condition",
    color: "cyan",
    articles: [
      { title: "How Revio's 150-Point Inspection Works", slug: "how-inspection-works", time: "6 min" },
      { title: "Understanding the Revio Deal Score™", slug: "deal-score-explained", time: "4 min" },
      { title: "Reading an Inspection Report", slug: "reading-inspection-report", time: "5 min" },
      { title: "Paint Thickness Testing Explained", slug: "paint-thickness", time: "4 min" },
    ],
  },
  {
    category: "Ownership & Costs",
    color: "emerald",
    articles: [
      { title: "Total Cost of Vehicle Ownership in Namibia", slug: "total-cost-ownership", time: "9 min" },
      { title: "Vehicle Insurance Explained", slug: "vehicle-insurance", time: "7 min" },
      { title: "Registration & Transfer Process", slug: "registration-transfer", time: "6 min" },
      { title: "Vehicle Import Guide", slug: "import-guide", time: "8 min" },
    ],
  },
  {
    category: "Maintenance",
    color: "amber",
    articles: [
      { title: "Oil Changes: When & Why", slug: "oil-change-guide", time: "5 min" },
      { title: "Tyre Care & Rotation", slug: "tyre-care", time: "4 min" },
      { title: "Battery Maintenance Tips", slug: "battery-care", time: "4 min" },
      { title: "Brake System Overview", slug: "brake-maintenance", time: "6 min" },
    ],
  },
];

const colorMap: Record<string, string> = {
  orange: "bg-orange-500/10 border-orange-500/30 text-orange-400",
  cyan: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
  emerald: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
  amber: "bg-amber-500/10 border-amber-500/30 text-amber-400",
};

const categoryColorMap: Record<string, string> = {
  "Buying Guides": "orange",
  "Inspection & Condition": "cyan",
  "Ownership & Costs": "emerald",
  "Maintenance": "amber",
};

export default function AdvicePage() {
  const [guideGroups, setGuideGroups] = useState(FALLBACK_GUIDES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLiveArticles() {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          // Group live database articles by category
          const categories = ["Buying Guides", "Inspection & Condition", "Ownership & Costs", "Maintenance"];
          const grouped = categories.map((cat) => {
            const catArticles = data
              .filter((a) => (a.category || "").toLowerCase() === cat.toLowerCase())
              .map((a) => ({
                title: a.title,
                slug: a.slug,
                time: "6 min",
                summary: a.summary || a.excerpt || "",
              }));

            // If this category has no articles in DB, fallback to static articles for this category
            const fallbackGroup = FALLBACK_GUIDES.find((g) => g.category === cat);
            return {
              category: cat,
              color: categoryColorMap[cat] || "orange",
              articles: catArticles.length > 0 ? catArticles : (fallbackGroup?.articles || []),
            };
          });

          // Check if there are articles with custom categories
          const otherArticles = data.filter(
            (a) => !categories.some((c) => c.toLowerCase() === (a.category || "").toLowerCase())
          );
          if (otherArticles.length > 0) {
            grouped.push({
              category: "Specialist Guides & Reports",
              color: "orange",
              articles: otherArticles.map((a) => ({
                title: a.title,
                slug: a.slug,
                time: "5 min",
                summary: a.summary || "",
              })),
            });
          }

          setGuideGroups(grouped);
        }
      } catch (err) {
        console.warn("Using fallback guides due to query error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadLiveArticles();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left">
      {/* Hero */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-surface-card via-surface-card to-orange-950/30 border border-orange-500/30 shadow-2xl space-y-4">
        <span className="text-xs font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
          <Lightbulb className="w-4 h-4" /> Revio Expert Buying Guides
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          YOUR NAMIBIAN VEHICLE BUYING KNOWLEDGE CENTRE
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Expert guides, inspection insights, finance explanations, and ownership advice — everything you need to make a confident, informed vehicle purchasing decision.
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: <Car className="w-5 h-5" />, label: "Buying Guides", href: "#buying-guides" },
          { icon: <ShieldCheck className="w-5 h-5" />, label: "Inspection", href: "#inspection-&-condition" },
          { icon: <DollarSign className="w-5 h-5" />, label: "Finance & Costs", href: "#ownership-&-costs" },
          { icon: <BookOpen className="w-5 h-5" />, label: "Maintenance", href: "#maintenance" },
        ].map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="p-4 bg-surface-card border border-surface-border rounded-2xl hover:border-revio-orange/50 transition-all flex items-center gap-3 group"
          >
            <span className="text-orange-400 group-hover:scale-110 transition-transform">{item.icon}</span>
            <span className="text-sm font-bold text-white">{item.label}</span>
          </a>
        ))}
      </div>

      {/* Guide Categories */}
      {guideGroups.map((group) => (
        <div key={group.category} id={group.category.toLowerCase().replace(/ /g, "-")} className="space-y-4">
          <h2 className="text-2xl font-black text-white border-b border-surface-border pb-3">
            {group.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.articles.map((art) => (
              <Link
                key={art.slug}
                href={`/advice/${art.slug}`}
                className="p-5 bg-surface-card border border-surface-border hover:border-revio-orange/50 rounded-2xl transition-all group flex flex-col justify-between gap-3"
              >
                <div>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border mb-3 ${colorMap[group.color] || colorMap.orange}`}>
                    {group.category}
                  </span>
                  <h3 className="text-sm font-bold text-white group-hover:text-revio-orange transition-colors">
                    {art.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">{art.time || "6 min"} read</span>
                  <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-revio-orange transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {/* CTA */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-revio-orange/20 to-orange-900/20 border border-revio-orange/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-black text-white mb-1">Ready to Make Your Move?</h3>
          <p className="text-sm text-zinc-400">Book a free consultation and let our experts guide you to the right vehicle.</p>
        </div>
        <Link href="/inspection" className="px-6 py-3 bg-revio-orange hover:bg-orange-500 text-white font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-all">
          Book Inspection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
