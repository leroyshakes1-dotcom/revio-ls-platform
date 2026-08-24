import React from "react";
import { ShieldCheck, Award, Sparkles, CheckCircle2 } from "lucide-react";

interface RevioConditionBadgeProps {
  condition: string;
  size?: "sm" | "md" | "lg";
  showTooltip?: boolean;
}

export default function RevioConditionBadge({ condition, size = "md", showTooltip = false }: RevioConditionBadgeProps) {
  const activeCondition = (condition === "Platinum" || condition === "Gold" || condition === "Silver") ? condition : "Gold";

  const config = {
    Platinum: {
      gradient: "bg-gradient-to-r from-[#E8E8E8] via-[#B8B8B8] to-[#F5F5F5] text-black border-white/80 shadow-platinum",
      icon: <Sparkles className={`${size === "lg" ? "w-4 h-4" : size === "md" ? "w-3.5 h-3.5" : "w-3 h-3"} text-zinc-900 fill-zinc-900`} />,
      label: "Platinum Certified",
      tip: "Like-new condition. 0 accidents, OEM paint verified, full authorized dealer service logbook.",
    },
    Gold: {
      gradient: "bg-gradient-to-r from-[#D4AF37] via-[#F4E5A0] to-[#C59B27] text-zinc-950 border-[#F4E5A0]/80 shadow-gold",
      icon: <ShieldCheck className={`${size === "lg" ? "w-4 h-4" : size === "md" ? "w-3.5 h-3.5" : "w-3 h-3"} text-zinc-900`} />,
      label: "Gold Tier",
      tip: "Excellent mechanical health. Minor cosmetic wear only, full service history.",
    },
    Silver: {
      gradient: "bg-gradient-to-r from-[#C0C0C0] via-[#E0E0E0] to-[#8A8A8A] text-zinc-950 border-zinc-300/80 shadow-silver",
      icon: <Award className={`${size === "lg" ? "w-4 h-4" : size === "md" ? "w-3.5 h-3.5" : "w-3 h-3"} text-zinc-900`} />,
      label: "Silver Tier",
      tip: "Roadworthy & mechanically safe. Standard wear documented, exceptional value.",
    },
  }[activeCondition];

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-[9px] gap-1 font-black",
    md: "px-3 py-1 text-xs gap-1.5 font-black",
    lg: "px-4 py-1.5 text-sm gap-2 font-black",
  }[size];

  return (
    <div className="relative group inline-block">
      <div
        className={`sheen-sweep inline-flex items-center uppercase tracking-wider rounded-full border transition-all duration-300 hover:scale-105 cursor-default font-heading ${config.gradient} ${sizeClasses}`}
      >
        {config.icon}
        <span>{config.label}</span>
      </div>
      {showTooltip && (
        <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-60 p-3 bg-[#1A202C] border border-[#2D3748] text-zinc-300 text-xs rounded-2xl shadow-2xl z-50 pointer-events-none text-left">
          <p className="font-bold text-white mb-0.5 font-heading text-sm flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-revio-orange" />
            Revio {condition} Standard
          </p>
          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{config.tip}</p>
        </div>
      )}
    </div>
  );
}
