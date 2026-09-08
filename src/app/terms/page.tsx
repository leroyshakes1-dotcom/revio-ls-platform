"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, FileText, CheckCircle2 } from "lucide-react";

export default function TermsOfServicePage() {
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
            <ShieldCheck className="w-3 h-3" /> Legal Terms Standard
          </span>
        </div>
        <h1 className="text-3xl font-black text-white">Terms of Service & Platform Agreement</h1>
        <p className="text-xs text-zinc-400">Effective Date: August 2026 · Revio Automotive CC (Republic of Namibia)</p>
      </div>

      <div className="p-8 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-6 text-xs">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-revio-orange" /> 1. Platform Operations & Scope
          </h2>
          <p>
            Revio Automotive CC operates a certified vehicle marketplace and media platform in Namibia ("Revio Automotive × L.S Performance"). By accessing or using our marketplace, valuation services, or inspection booking tools, you agree to comply with these terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Vehicle Listings & Certified Inspection Standard</h2>
          <p>
            All vehicles listed on Revio undergo an independent 150-Point Physical Inspection audit. Price listings are displayed in Namibian Dollars (N$ / NAD). Certified dealer badges indicate verified Namibian dealership partners.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Finance Calculator & Legal Disclaimer</h2>
          <p>
            Calculations performed on the Finance Calculator are provided strictly as budgeting estimates based on standard Namibian benchmark rates (default 11%). Actual credit approvals, deposit requirements, and interest rates remain subject to formal credit underwriting by authorized Namibian banking institutions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. User Responsibilities & Seller Valuation Terms</h2>
          <p>
            When submitting vehicle details via the 2-Minute Sell/Valuation form, users guarantee that all provided specifications, mileage readings, and photos are accurate and truthful.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Marketplace Intermediary Notice</h2>
          <p>
            Revio Automotive CC operates as a technology marketplace platform and advertising intermediary. Revio does not own, possess, inspect (unless specifically commissioned), warrant, or guarantee vehicles listed by third-party dealers or private sellers. All vehicle transactions are concluded directly between the buyer and the seller. Revio assumes no liability for the condition, title, or fitness of any vehicle.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by Namibian law, Revio Automotive CC, its directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform, including but not limited to loss of profits, data, or goodwill. Our total aggregate liability shall not exceed the fees paid by you to Revio in the twelve (12) months preceding the event giving rise to the claim.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">7. Acceptable Use</h2>
          <p>
            Users may not: submit false vehicle information, use automated bots or scrapers, attempt to gain unauthorized access to staff systems, harass other users or staff, use the platform for money laundering or fraud.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">8. Dispute Resolution</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Any dispute arising from the use of the Revio Automotive platform shall first be addressed through 
            informal negotiation by contacting us at revioautomotivecc@gmail.com. If a resolution is not reached 
            within 30 days, the matter shall be referred to mediation under the laws of the Republic of Namibia. 
            The jurisdiction for any legal proceedings shall be the courts of Windhoek, Namibia.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Vehicle condition disputes must be raised within 7 days of physical vehicle collection. Revio Automotive 
            is a marketplace intermediary and is not liable for misrepresentation by third-party sellers or dealers. 
            All inspection reports are advisory and do not constitute a warranty.
          </p>
        </section>

        <section className="space-y-2 border-t border-[#4C566A] pt-4">
          <h2 className="text-base font-bold text-white">9. Governing Law</h2>
          <p>These terms shall be governed by and construed in accordance with the laws of the Republic of Namibia.</p>
          <p className="font-mono text-white">Revio Automotive CC — Reg: Windhoek, Namibia</p>
          <p className="text-revio-orange font-bold font-mono">Phone: +264 81 684 3094 | Email: revioautomotivecc@gmail.com</p>
        </section>
      </div>
    </div>
  );
}
