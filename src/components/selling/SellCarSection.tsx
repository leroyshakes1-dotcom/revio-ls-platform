"use client";

import React, { useState } from "react";
import { DollarSign, ShieldCheck, CheckCircle2, ArrowRight, Car, UserCheck } from "lucide-react";
import ConsultationModal from "../consultation/ConsultationModal";

export default function SellCarSection() {
  const [consultationOpen, setConsultationOpen] = useState(false);

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-8 shadow-corporate text-left space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <span className="text-xs font-bold text-revio-orange uppercase tracking-wider block">
            Revio Seller Assistance Program
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            SELL YOUR VEHICLE WITH REVIO AUTOMOTIVE
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
            We help private sellers and dealerships in Namibia get maximum market value through transparent Revio Certification, professional photography, and certified dealer broadcasting.
          </p>
        </div>

        <button
          onClick={() => setConsultationOpen(true)}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-revio-orange to-revio-amber hover:from-orange-700 hover:to-orange-600 text-white font-bold text-xs shadow-md transition-all whitespace-nowrap"
        >
          Book Free Seller Consultation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 text-revio-orange font-bold flex items-center justify-center">
            1
          </div>
          <h4 className="font-bold text-slate-900 text-sm">Instant Market Valuation</h4>
          <p className="text-slate-600">
            Algorithmically evaluate your car's true trade-in and retail worth using real Namibian market telemetry.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 text-revio-orange font-bold flex items-center justify-center">
            2
          </div>
          <h4 className="font-bold text-slate-900 text-sm">Revio Inspection & Badge</h4>
          <p className="text-slate-600">
            Pass our 150-point diagnostic check to receive an official **Platinum**, **Gold**, or **Silver** condition badge.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 text-revio-orange font-bold flex items-center justify-center">
            3
          </div>
          <h4 className="font-bold text-slate-900 text-sm">Broadcasting & Escrow</h4>
          <p className="text-slate-600">
            Broadcast your vehicle to thousands of verified buyers and certified dealerships with secure escrow protection.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-orange-100 text-revio-orange font-bold flex items-center justify-center">
            4
          </div>
          <h4 className="font-bold text-slate-900 text-sm">Hassle-Free Payout</h4>
          <p className="text-slate-600">
            Complete ownership transfer and receive immediate payout into your Namibian bank account.
          </p>
        </div>
      </div>

      <ConsultationModal
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
        initialCategory="selling"
      />
    </section>
  );
}
