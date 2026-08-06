"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Lock, FileText } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-left font-sans text-zinc-300 leading-relaxed">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Revio Platform
      </Link>

      <div className="p-8 rounded-3xl bg-[#3B4252] border border-[#4C566A] shadow-2xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Data Protection Verified
          </span>
        </div>
        <h1 className="text-3xl font-black text-white">Privacy Policy & Data Protection Notice</h1>
        <p className="text-xs text-zinc-400">Effective Date: August 2026 · Revio Automotive CC (Windhoek, Namibia)</p>
      </div>

      <div className="p-8 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-6 text-xs">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-revio-orange" /> 1. Regulatory Context (Namibia)
          </h2>
          <p>
            Revio Automotive CC ("Revio", "we", "us") respects your privacy and is committed to protecting your personal data in compliance with the Namibian constitution and applicable data protection principles governing commercial operations in the Republic of Namibia.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-revio-orange" /> 2. Information We Collect
          </h2>
          <p>We collect personal information necessary to facilitate vehicle valuations, 150-point inspections, test drives, and finance pre-approvals:</p>
          <ul className="list-disc pl-5 space-y-1 text-zinc-300">
            <li>Contact Information: Full Name, Phone Number, Email Address, City/Town location.</li>
            <li>Vehicle Data: Vehicle Registration, VIN, Make, Model, Mileage, and photos provided during valuation submissions.</li>
            <li>Financial Data: Income estimates and deposit figures submitted to the Finance Calculator for pre-approval estimations.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. How We Use Your Information</h2>
          <p>Your information is processed strictly for legitimate commercial automotive services:</p>
          <ul className="list-disc pl-5 space-y-1 text-zinc-300">
            <li>Connecting private sellers with verified Namibian dealerships for competitive instant offers.</li>
            <li>Scheduling 150-Point Certified Vehicle Inspections and VIP Test Drives.</li>
            <li>Dispatching real-time lead alerts to our authorized staff via secure webhooks and notifications.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Data Storage & Security</h2>
          <p>
            All data is encrypted in transit and at rest using enterprise-grade SSL/TLS protocols backed by Supabase Postgres infrastructure with strict Row-Level Security (RLS) policies. We do not sell your personal data to third-party marketing brokers.
          </p>
        </section>

        <section className="space-y-2 border-t border-[#4C566A] pt-4">
          <h2 className="text-base font-bold text-white">5. Contact Us</h2>
          <p>For data inquiry requests or updates regarding your submitted vehicle leads, contact:</p>
          <p className="font-mono text-white">Revio Automotive CC — Windhoek, Namibia</p>
          <p className="text-revio-orange font-bold font-mono">Phone: +264 81 684 3094 | Email: revioautomotivecc@gmail.com</p>
        </section>
      </div>
    </div>
  );
}
