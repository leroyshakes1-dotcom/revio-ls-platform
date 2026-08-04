"use client";

import React from "react";
import { BookOpen, CheckCircle2, AlertTriangle, ShieldCheck, Landmark } from "lucide-react";

export default function BuyingAdviceSection() {
  const adviceItems = [
    {
      title: "1. Always Request a 150-Point Paint & ECU Diagnostic",
      desc: "Cosmetic re-sprays often hide chassis damage from past accidents. Ensure your vehicle has verified OEM paint thickness (100-120 µm) and zero stored fault codes.",
      icon: <ShieldCheck className="w-5 h-5 text-revio-orange" />,
    },
    {
      title: "2. Understand Namibian Financing Terms (11% Benchmark)",
      desc: "Standard prime interest rates in Namibia average 11.0%. Calculate deposit offsets (minimum 10% recommended) to keep monthly installments under 25% of gross income.",
      icon: <Landmark className="w-5 h-5 text-emerald-600" />,
    },
    {
      title: "3. Evaluate Resale Telemetry & Desert Suitability",
      desc: "4x4 vehicles like the Toyota Land Cruiser and Hilux retain up to 75% residual value after 3 years in Namibia compared to imported luxury sedans.",
      icon: <CheckCircle2 className="w-5 h-5 text-blue-600" />,
    },
    {
      title: "4. Verify Full Dealer Logbook Records",
      desc: "Never accept unverified stamped logbooks. Revio cross-references service history with official Namibian dealer franchises.",
      icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
    },
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-8 shadow-corporate text-left space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="text-xs font-bold text-revio-orange uppercase tracking-wider block">
          Revio Advisory Hub
        </span>
        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-revio-orange" />
          EXPERT AUTOMOTIVE BUYING & FINANCING GUIDELINES
        </h2>
        <p className="text-xs text-slate-500">
          Professional advice compiled by Revio inspectors and financial advisors in Windhoek.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {adviceItems.map((item, idx) => (
          <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              {item.icon}
              <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
