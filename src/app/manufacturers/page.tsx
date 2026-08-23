"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Award, AlertTriangle } from "lucide-react";
import { MOCK_MANUFACTURERS, Manufacturer } from "@/data/manufacturers";
import { getManufacturers } from "@/lib/data";

export default function ManufacturersIndexPage() {
  const [brands, setBrands] = useState<Manufacturer[]>(MOCK_MANUFACTURERS);

  useEffect(() => {
    getManufacturers().then((data) => {
      if (data && data.length > 0) setBrands(data as unknown as Manufacturer[]);
    }).catch(() => { });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-amber-950/30 border border-amber-500/30 shadow-2xl space-y-3">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
          Automotive Intelligence Hub
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          MANUFACTURER DOSSIERS & RELIABILITY
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
          Deep-dive technical dossiers, common mechanical failure points, Namibian desert terrain performance ratings, and active certified listings for major manufacturers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {brands.map((brand) => (
          <div
            key={brand.slug}
            className="p-6 bg-dark-800/90 border border-zinc-800 hover:border-amber-500/50 rounded-3xl space-y-4 shadow-xl transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-white">{brand.name}</h3>
                <span className="text-xs text-zinc-400">{brand.country}</span>
              </div>
              <div className="px-3 py-1 bg-amber-950 text-amber-400 border border-amber-800 rounded-full font-mono text-xs font-extrabold">
                Reliability: {brand.reliabilityScore}%
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">{brand.description}</p>

            <div className="space-y-1.5 text-xs bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Common Mechanical Failure Points
              </span>
              <ul className="space-y-1 text-zinc-400 text-[11px]">
                {(brand.commonIssues || []).map((issue, idx) => (
                  <li key={idx}>• {issue}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-400">{brand.activeListingsCount} Certified Listings</span>
              <Link
                href={`/marketplace?make=${encodeURIComponent(brand.name)}`}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs shadow-gold-glow flex items-center gap-1.5 cursor-pointer transition-all"
              >
                View Active {brand.name} Inventory
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
