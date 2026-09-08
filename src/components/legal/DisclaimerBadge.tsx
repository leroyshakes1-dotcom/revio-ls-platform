"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";

interface DisclaimerBadgeProps {
  type?: "listing" | "finance" | "inspection";
  className?: string;
}

const DISCLAIMERS = {
  listing: "Prices and specifications are indicative. Final pricing subject to dealer confirmation. Revio Automotive acts as a marketplace intermediary and does not own the vehicles listed.",
  finance: "Finance illustrations are estimates only. Final terms depend on credit assessment by the financing institution. Revio Automotive is not a registered credit provider.",
  inspection: "Inspection scores are based on the 150-Point Revio Check at the time of assessment. Mechanical condition may change. This is not a warranty or guarantee.",
};

export default function DisclaimerBadge({ type = "listing", className = "" }: DisclaimerBadgeProps) {
  return (
    <div className={`flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[11px] text-zinc-400 leading-relaxed ${className}`}>
      <AlertTriangle className="w-3.5 h-3.5 text-amber-500/60 flex-shrink-0 mt-0.5" />
      <span>{DISCLAIMERS[type]}</span>
    </div>
  );
}
