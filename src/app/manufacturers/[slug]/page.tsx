"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Award,
  AlertTriangle,
  ArrowRight,
  Gauge,
  CheckCircle2
} from "lucide-react";
import { MOCK_MANUFACTURERS, Manufacturer } from "@/data/manufacturers";

export default function ManufacturerDetailPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "toyota";
  const brand =
    MOCK_MANUFACTURERS.find((m) => m.slug === slug || m.name.toLowerCase() === slug.toLowerCase()) ||
    MOCK_MANUFACTURERS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <Link
        href="/manufacturers"
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Manufacturer Dossiers
      </Link>

      <div className="p-8 sm:p-10 rounded-3xl bg-dark-800 border border-amber-500/30 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
              Manufacturer Intelligence Dossier
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white mt-1">{brand.name}</h1>
            <p className="text-xs text-zinc-400 font-semibold">{brand.country} • Established Auto Manufacturer</p>
          </div>
          <div className="px-4 py-2 bg-amber-950/80 text-amber-400 border border-amber-800/80 rounded-2xl font-mono text-sm font-black flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            Reliability Score: {brand.reliabilityScore}%
          </div>
        </div>

        <p className="text-sm text-zinc-300 max-w-3xl leading-relaxed">{brand.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Known Namibian Failure Points & Maintenance
          </h3>
          <ul className="space-y-2.5 text-xs text-zinc-300">
            {(brand.commonIssues || []).map((issue, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-dark-900 p-3 rounded-xl border border-zinc-800">
                <span className="text-amber-400 font-bold">•</span>
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Revio Certification Recommendation
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed mt-2">
              {brand.name} vehicles in Namibia maintain strong resale value due to extensive dealer networks in Windhoek and coastal hubs. We recommend verifying logbook servicing and requesting a 150-point diagnostic check before purchasing.
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-700/60 flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">{brand.activeListingsCount} Certified Listings</span>
            <Link
              href={`/marketplace?make=${encodeURIComponent(brand.name)}`}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs shadow-gold-glow flex items-center gap-2"
            >
              Browse Active {brand.name} Inventory <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
