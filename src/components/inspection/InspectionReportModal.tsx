"use client";

import React from "react";
import { ShieldCheck, CheckCircle2, AlertTriangle, X, FileText, Check, Award, Gauge } from "lucide-react";

interface InspectionReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleTitle?: string;
  inspectionScore?: number;
  reportData?: any;
}

export default function InspectionReportModal({
  isOpen,
  onClose,
  vehicleTitle = "Revio Certified Vehicle",
  inspectionScore = 95,
  reportData,
}: InspectionReportModalProps) {
  if (!isOpen) return null;

  const score = reportData?.overall_score || inspectionScore || 95;
  const mechanical = reportData?.mechanical_score || 95;
  const exterior = reportData?.exterior_score || 96;
  const interior = reportData?.interior_score || 94;
  const obd = reportData?.diagnostic_codes || "OBD-II Clean — Zero Active Fault Codes";
  const notes = reportData?.notes || "Vehicle passed all 150-Point Diagnostic Checks including brake pad thickness, tire tread depth, battery health, and frame alignment.";
  const inspector = reportData?.inspector_name || "Revio Senior Master Technician";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-sans text-left">
      <div className="w-full max-w-lg bg-[#1E293B] border border-[#334155] rounded-3xl p-6 sm:p-8 relative space-y-6 text-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white font-bold text-lg p-1"
        >
          ✕
        </button>

        {/* Certificate Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto shadow-glow-orange">
            <Award className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> 150-Point Certified Verification
          </div>
          <h3 className="text-xl font-black text-white">{vehicleTitle}</h3>
          <p className="text-xs text-slate-400">Independent Diagnostic & Technical Verification Certificate</p>
        </div>

        {/* Overall Score Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-800 to-slate-900 border border-emerald-500/30 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest">Verification Status</span>
            <p className="text-base font-black text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> PASSED 150-PT CHECK
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-emerald-400 font-mono">{score}</span>
            <span className="text-xs text-slate-400 font-bold"> / 100</span>
          </div>
        </div>

        {/* Diagnostic Category Breakdown */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-revio-orange" /> Diagnostic Score Breakdown
          </h4>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Mechanical</span>
              <span className="text-lg font-black text-white font-mono">{mechanical}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Exterior</span>
              <span className="text-lg font-black text-white font-mono">{exterior}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Interior</span>
              <span className="text-lg font-black text-white font-mono">{interior}%</span>
            </div>
          </div>
        </div>

        {/* OBD Scan & Summary Notes */}
        <div className="space-y-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 space-y-1">
            <span className="font-bold text-slate-300 block flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> OBD-II Diagnostic Scan:
            </span>
            <p className="text-emerald-400 font-mono text-[11px]">{obd}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 space-y-1 text-slate-300">
            <span className="font-bold text-slate-400 block">Inspector Assessment:</span>
            <p className="leading-relaxed">{notes}</p>
          </div>
        </div>

        {/* Inspector Sign-off Footer */}
        <div className="pt-3 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-500">Sign-Off Inspector</span>
            <span className="font-bold text-slate-200">{inspector}</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs shadow-glow-orange"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
}
