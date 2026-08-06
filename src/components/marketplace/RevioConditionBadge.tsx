import React from "react";
import { ShieldCheck, Award, Sparkles } from "lucide-react";

interface RevioConditionBadgeProps {
  condition: string;
  size?: "sm" | "md" | "lg";
  showTooltip?: boolean;
}

export default function RevioConditionBadge({ condition, size = "md", showTooltip = false }: RevioConditionBadgeProps) {
  const activeCondition = (condition === "Platinum" || condition === "Gold" || condition === "Silver") ? condition : "Gold";

  const styles = {
    Platinum: {
      bg: "bg-cyan-950/60 border-badge-platinum/50 text-badge-platinum",
      icon: <Sparkles className={`text-badge-platinum ${size === "lg" ? "w-4 h-4" : "w-3 h-3"}`} />,
      label: "Platinum Certified",
      tip: "Like-new. Zero accidents, full dealer logbook, OEM paint verified.",
    },
    Gold: {
      bg: "bg-amber-950/60 border-badge-gold/50 text-badge-gold",
      icon: <Award className={`text-badge-gold ${size === "lg" ? "w-4 h-4" : "w-3 h-3"}`} />,
      label: "Gold Condition",
      tip: "Excellent mechanical health. Minor cosmetic wear. Good service records.",
    },
    Silver: {
      bg: "bg-slate-800/60 border-badge-silver/50 text-badge-silver",
      icon: <ShieldCheck className={`text-badge-silver ${size === "lg" ? "w-4 h-4" : "w-3 h-3"}`} />,
      label: "Silver Quality",
      tip: "Roadworthy and mechanically sound. Average wear items documented.",
    },
  }[activeCondition];

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] gap-1",
    md: "px-2.5 py-1 text-xs gap-1.5",
    lg: "px-3.5 py-1.5 text-sm gap-2",
  }[size];

  return (
    <div className="relative group inline-block">
      <div className={`inline-flex items-center font-bold tracking-wide rounded-full border backdrop-blur-sm transition-all duration-200 hover:scale-105 ${styles.bg} ${sizeClasses}`}>
        {styles.icon}
        <span>{styles.label}</span>
      </div>
      {showTooltip && (
        <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-56 p-2.5 bg-surface-overlay border border-surface-border text-slate-300 text-xs rounded-xl shadow-card-hover z-50 pointer-events-none">
          <p className="font-bold text-white mb-0.5">Revio {condition} Standard</p>
          <p className="text-[11px] text-slate-400 leading-snug">{styles.tip}</p>
        </div>
      )}
    </div>
  );
}
