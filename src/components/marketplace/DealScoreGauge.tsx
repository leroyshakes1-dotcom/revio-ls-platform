"use client";

import React, { useState } from "react";
import { TrendingDown, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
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

  const radius = size === "lg" ? 44 : size === "md" ? 28 : 18;
  const sw = size === "lg" ? 8 : size === "md" ? 5 : 3.5;
  const circ = 2 * Math.PI * radius;
  const normScore = dealScore <= 10 ? Math.round(dealScore * 10) : Math.round(dealScore);
  const offset = circ - (normScore / 100) * circ;

  const color = normScore >= 90 ? "#22C55E" : normScore >= 75 ? "#F59E0B" : "#3B82F6";
  const label = normScore >= 90 ? "Exceptional" : normScore >= 75 ? "Great Price" : "Fair Value";
  const displayScore = (normScore / 10).toFixed(1);

  return (
    <>
      <button
        onClick={() => interactiveModal && setModalOpen(true)}
        className="relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-surface-card/80 border border-surface-border backdrop-blur-sm hover:border-revio-orange/40 transition-all hover:scale-105"
        title="Revio Deal Score"
      >
        <svg className="-rotate-90 flex-shrink-0" width={radius * 2 + sw * 2} height={radius * 2 + sw * 2}>
          <circle cx={radius + sw} cy={radius + sw} r={radius} stroke="rgba(51,65,85,0.6)" strokeWidth={sw} fill="transparent" />
          <circle
            cx={radius + sw} cy={radius + sw} r={radius}
            stroke={color} strokeWidth={sw}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round" fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
          <text
            x={radius + sw} y={radius + sw}
            textAnchor="middle" dominantBaseline="central"
            style={{
              fill: color,
              fontSize: size === "lg" ? "16px" : "10px",
              fontWeight: "900",
              transform: `rotate(90deg)`,
              transformOrigin: `${radius + sw}px ${radius + sw}px`,
            }}
          >
            {displayScore}
          </text>
        </svg>
        <div className="flex flex-col text-left">
          <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Deal Score</span>
          <span className="text-xs font-extrabold" style={{ color }}>{label}</span>
        </div>
      </button>

      {/* Modal */}
      {modalOpen && dealResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="w-full max-w-lg bg-surface-overlay border border-surface-border rounded-2xl shadow-card-hover p-6 relative space-y-5">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white text-xl font-bold">×</button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-revio-orange/10 border border-revio-orange/30 flex items-center justify-center text-revio-orange">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                  Revio Deal Score
                  <span className="text-sm px-2 py-0.5 rounded-full font-extrabold bg-surface-card border border-surface-border" style={{ color }}>
                    {dealScore} / 100
                  </span>
                </h3>
                <p className="text-xs text-slate-500">Algorithmic Namibian market evaluation</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 bg-surface-card rounded-xl border border-surface-border">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Market Value</span>
                <p className="text-sm font-extrabold text-white mt-0.5">{formatCurrency(dealResult.estimatedMarketPrice)}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">vs Market</span>
                <p className="text-sm font-extrabold text-green-400 flex items-center gap-1 mt-0.5">
                  <TrendingDown className="w-4 h-4" /> {dealResult.marketDeltaPercentage}% Below
                </p>
              </div>
            </div>

            {dealResult.pros.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-green-400 uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Strengths
                </h4>
                {dealResult.pros.map((pro, i) => (
                  <div key={i} className="text-xs text-slate-300 flex gap-2 bg-green-950/30 border border-green-900/30 p-2 rounded-lg">
                    <span className="text-green-500 font-bold flex-shrink-0">•</span> {pro}
                  </div>
                ))}
              </div>
            )}

            {dealResult.warnings.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Notes
                </h4>
                {dealResult.warnings.map((w, i) => (
                  <div key={i} className="text-xs text-slate-300 flex gap-2 bg-amber-950/30 border border-amber-900/30 p-2 rounded-lg">
                    <span className="text-amber-500 font-bold flex-shrink-0">•</span> {w}
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 bg-revio-orange/10 border border-revio-orange/20 rounded-xl text-xs">
              <p className="font-bold text-revio-orange mb-0.5">Revio Verdict</p>
              <p className="text-slate-300">{dealResult.recommendation}</p>
            </div>

            <button onClick={() => setModalOpen(false)} className="w-full py-2.5 bg-surface-card hover:bg-surface-overlay text-slate-300 font-bold text-xs rounded-xl border border-surface-border transition-all">
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
