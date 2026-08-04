"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Search, DollarSign, Award, Wrench, ArrowRight } from "lucide-react";

export default function ServicesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left">
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-orange-950/40 border border-orange-500/40 shadow-2xl space-y-4">
        <span className="text-xs font-bold text-orange-400 uppercase tracking-wider block">
          Revio Automotive Consultation & Services
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          TRANSPARENT AUTOMOTIVE PARTNER IN NAMIBIA
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          From customized vehicle sourcing to professional 150-point diagnostics, valuation appraisals, and pre-approved Namibian financing, Revio is your trusted partner.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Pre-Purchase 150-Point Inspection</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Detailed physical and digital diagnostic check covering paint thickness, compression, OBD-II faults, chassis integrity, and road test.
          </p>
          <Link
            href="/inspection"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 hover:text-orange-300"
          >
            Book Inspection <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Custom Vehicle Sourcing</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Can't find your dream supercar or rare 4x4 in Windhoek? We source verified vehicles across Southern Africa directly to your doorstep.
          </p>
          <Link
            href="/ai-assistant"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
          >
            Request Vehicle Sourcing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <DollarSign className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Official Vehicle Valuations</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Instant Namibian market trade-in and retail valuation estimates powered by real transaction data and Revio Deal Score intelligence.
          </p>
          <Link
            href="/finance"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            Calculate Vehicle Valuation <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
