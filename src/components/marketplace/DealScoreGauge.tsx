"use client";

import React, { useState, useEffect, useRef } from "react";
import { TrendingDown, TrendingUp, CheckCircle2, AlertTriangle, ShieldCheck, Zap } from "lucide-react";
import { DealScoreResult } from "@/lib/dealScore";
import { formatCurrency } from "@/lib/utils";

interface DealScoreGaugeProps {
  dealScore: number;
  dealResult?: DealScoreResult;
  size?: "sm" | "md" | "lg";
  interactiveModal?: boolean;
}

export default function DealScoreGauge({ dealScore, dealResult, size = "md", interactiveModal = true }: DealScoreGaugeProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const gaugeRef = useRef<HTMLButtonElement>(null);

  const radius = size === "lg" ? 42 : size === "md" ? 26 : 16;
  const sw = size === "lg" ? 7 : size === "md" ? 4.5 : 3;
  const circ = 2 * Math.PI * radius;
  // BUG-001 fix: dealScore is now always 0–10 (from calculateDealScore). No dual-scale logic needed.
  const targetScore = Math.min(10, Math.max(0, dealScore || 0));
  const normPercent = (targetScore / 10) * 100;

  // Count-up animation on view
  useEffect(() => {
    let start = 0;
    const duration = 800; // ms
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = targetScore / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= targetScore) {
        setAnimatedScore(targetScore);
        setHasAnimated(true);
        clearInterval(timer);
      } else {
        setAnimatedScore(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [targetScore]);

  const offset = hasAnimated ? circ - (normPercent / 100) * circ : circ;
  // BUG-014 fix: stable ID using useId() instead of Math.random() on every render
  const uid = React.useId().replace(/:/g, "-");
  const gradientId = `deal-score-grad-${uid}`;

  const label = targetScore >= 9.0 ? "Exceptional Deal" : targetScore >= 7.5 ? "Great Value" : "Fair Market";

  return (
    <>
      <button
        ref={gaugeRef}
        type="button"
        onClick={() => interactiveModal && setModalOpen(true)}
        className="relative group flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-surface-card/90 border border-surface-border backdrop-blur-md hover:border-revio-gold/60 transition-all duration-300 hover:scale-105 cursor-pointer shadow-sm text-left"
        title="Revio Algorithmic Deal Score (0–10)"
      >
        <div className="relative flex items-center justify-center flex-shrink-0">
          <svg className="-rotate-90" width={radius * 2 + sw * 2} height={radius * 2 + sw * 2}>
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4A63E" />
                <stop offset="100%" stopColor="#FF5A36" />
              </linearGradient>
            </defs>
            {/* Background track */}
            <circle
              cx={radius + sw}
              cy={radius + sw}
              r={radius}
              stroke="rgba(76,86,106,0.4)"
              strokeWidth={sw}
              fill="transparent"
            />
            {/* Animated Gauge Arc */}
            <circle
              cx={radius + sw}
              cy={radius + sw}
              r={radius}
              stroke={`url(#${gradientId})`}
              strokeWidth={sw}
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.4, 0, 0.2, 1)" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`font-black font-tabular text-[#D4A63E] ${
                size === "lg" ? "text-base" : size === "md" ? "text-[11px]" : "text-[9px]"
              }`}
            >
              {animatedScore.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider font-heading">
            Deal Score
          </span>
          <span className="text-xs font-black text-white font-heading tracking-wide">
            {label}
          </span>
        </div>
      </button>

      {/* Breakdown Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="w-full max-w-lg bg-[#1A202C] border border-[#2D3748] rounded-3xl shadow-2xl p-6 sm:p-8 relative space-y-5 text-left">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-xl transition-colors cursor-pointer text-lg font-bold"
            >
              ×
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-revio-gold/15 border border-revio-gold/30 flex items-center justify-center text-revio-gold shadow-glow-amber">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white font-heading tracking-wide flex items-center gap-2">
                  Revio Deal Score Matrix
                  <span className="text-sm px-2.5 py-0.5 rounded-full font-black font-tabular bg-[#2D3748] text-revio-gold border border-revio-gold/40">
                    {/* BUG-001 fix: use algorithmically-calculated score (0-10 scale) for consistency */}
                    {(dealResult?.score ?? targetScore).toFixed(1)} / 10
                  </span>
                </h3>
                <p className="text-xs text-zinc-400">Algorithmic Namibian market fair-value & condition evaluation</p>
              </div>
            </div>

            {dealResult && (
              <div className="grid grid-cols-2 gap-3 p-4 bg-[#12161F] rounded-2xl border border-zinc-700/60">
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase font-heading">Estimated Market Fair Price</span>
                  <p className="text-sm font-black text-white font-tabular mt-0.5">{formatCurrency(dealResult.estimatedMarketPrice)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase font-heading">Market Advantage</span>
                  {dealResult.marketDeltaPercentage >= 0 ? (
                    <p className="text-sm font-black text-emerald-400 font-tabular flex items-center gap-1 mt-0.5">
                      <TrendingDown className="w-4 h-4 text-emerald-400" /> {dealResult.marketDeltaPercentage}% Below Market
                    </p>
                  ) : (
                    <p className="text-sm font-black text-amber-400 font-tabular flex items-center gap-1 mt-0.5">
                      <TrendingUp className="w-4 h-4 text-amber-400" /> +{Math.abs(dealResult.marketDeltaPercentage)}% Above Market
                    </p>
                  )}
                </div>
              </div>
            )}

            {dealResult?.pros && dealResult.pros.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider font-heading flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Valuation Highlights
                </h4>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  {dealResult.pros.map((pro, i) => (
                    <div key={i} className="flex gap-2 bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-xl">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{pro}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-revio-orange/30 rounded-2xl text-xs space-y-1">
              <p className="font-black text-revio-orange uppercase font-heading tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Revio Inspector & Algorithm Verdict
              </p>
              <p className="text-zinc-300 leading-relaxed">
                {dealResult?.recommendation || "Priced competitively for the current Namibian pre-owned automotive market with clean verification."}
              </p>
            </div>

            <button
              onClick={() => setModalOpen(false)}
              className="w-full py-3 bg-[#2D3748] hover:bg-[#3B4252] text-white font-bold text-xs rounded-xl border border-zinc-600 transition-all cursor-pointer"
            >
              Close Breakdown
            </button>
          </div>
        </div>
      )}
    </>
  );
}
