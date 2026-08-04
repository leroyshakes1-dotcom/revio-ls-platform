"use client";

import React from "react";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import { ShieldCheck, Calculator, Landmark } from "lucide-react";

export default function FinancePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left">
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-emerald-950/40 border border-emerald-500/40 shadow-2xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-gold-glow">
            <Landmark className="w-4 h-4 text-emerald-400" /> Namibian Vehicle Finance Guidance
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          TOTAL OWNERSHIP & FINANCE CALCULATOR
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Accurately calculate monthly car payments with standard 11% Namibian interest rates, deposit percentages, 12-72 month terms, balloon payments, and real-world fuel, maintenance, and insurance costs.
        </p>
      </div>

      <FinanceCalculator initialPrice={1145000} />
    </div>
  );
}
