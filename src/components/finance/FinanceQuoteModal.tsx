"use client";

import React, { useState } from "react";
import { DollarSign, Mail, Phone, User, X, CheckCircle2, ShieldCheck, ChevronRight, Calculator } from "lucide-react";
import ConsentCheckbox from "@/components/legal/ConsentCheckbox";
import { formatCurrency } from "@/lib/utils";

interface FinanceQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  calculation: {
    vehiclePrice: number;
    deposit: number;
    interestRate: number;
    loanTermMonths: number;
    balloonNad: number;
    monthlyInstallment: number;
    monthlyFuel: number;
    monthlyInsurance: number;
    monthlyMaintenance: number;
    totalMonthlyOwnership: number;
  };
}

export default function FinanceQuoteModal({ isOpen, onClose, calculation }: FinanceQuoteModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please agree to the privacy policy to proceed.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const calcBreakdown = `
Finance Calculation & Pre-Approval Application:
• Vehicle Price: N$ ${calculation.vehiclePrice.toLocaleString()}
• Deposit: N$ ${calculation.deposit.toLocaleString()}
• Loan Term: ${calculation.loanTermMonths} Months @ ${calculation.interestRate}% Interest
• Balloon Payment: N$ ${calculation.balloonNad.toLocaleString()}
• Estimated Monthly Installment: N$ ${calculation.monthlyInstallment.toLocaleString()} / mo
• Total Monthly Running Cost: N$ ${calculation.totalMonthlyOwnership.toLocaleString()} / mo (includes Fuel N$ ${calculation.monthlyFuel.toLocaleString()}, Ins N$ ${calculation.monthlyInsurance.toLocaleString()}, Maint N$ ${calculation.monthlyMaintenance.toLocaleString()})
• Customer Notes: ${notes || "None provided"}
    `.trim();

    try {
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          email,
          phone,
          location: "Windhoek",
          type: "finance_application",
          vehicleTitle: `Finance Pre-Approval for N$ ${calculation.vehiclePrice.toLocaleString()}`,
          notes: calcBreakdown
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit finance estimate request');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit estimate request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="w-full max-w-lg bg-[#1A202C] border border-[#2D3748] rounded-3xl shadow-2xl p-6 sm:p-8 relative space-y-6 text-left max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-glow-orange">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-white">Estimate Calculations Dispatched!</h3>
              <p className="text-xs text-zinc-300 max-w-sm mx-auto leading-relaxed">
                Thank you, <span className="text-white font-bold">{name}</span>. Your personalized finance breakdown and pre-approval estimate for <span className="text-orange-400 font-bold">N$ {calculation.vehiclePrice.toLocaleString()}</span> has been forwarded to our finance desk and will be sent to <span className="text-white font-bold">{email}</span>.
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-ambient-glow transition-all cursor-pointer"
            >
              Close Window
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shadow-glow-orange">
                <Calculator className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Email Finance Pre-Approval Estimate</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Receive your official budget estimation and pre-approval breakdown.</p>
              </div>
            </div>

            {/* Calculation Summary Pill */}
            <div className="p-4 bg-[#2D3748]/60 border border-zinc-700/60 rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between items-center border-b border-zinc-700 pb-2">
                <span className="text-zinc-400 font-bold">Vehicle Purchase Price:</span>
                <span className="text-white font-extrabold font-mono text-sm">{formatCurrency(calculation.vehiclePrice)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Estimated Monthly Installment:</span>
                <span className="text-orange-400 font-extrabold font-mono">{formatCurrency(calculation.monthlyInstallment)} / mo</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">All-Inclusive Ownership Cost:</span>
                <span className="text-emerald-400 font-extrabold font-mono">{formatCurrency(calculation.totalMonthlyOwnership)} / mo</span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-orange-400" /> Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johan Steenkamp"
                  className="w-full bg-[#2D3748] border border-zinc-600 rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-orange-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-300 block mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-orange-400" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+264 81 123 4567"
                    className="w-full bg-[#2D3748] border border-zinc-600 rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300 block mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-orange-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="johan@gmail.com"
                    className="w-full bg-[#2D3748] border border-zinc-600 rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1.5">Additional Notes / Preferred Bank (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Banking with FNB Namibia, looking for 54-month term..."
                  className="w-full bg-[#2D3748] border border-zinc-600 rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-orange-400 resize-none"
                />
              </div>

              <ConsentCheckbox checked={consent} onChange={setConsent} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black text-xs shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? "Sending Breakdown..." : "Email Me My Free Estimate & Pre-Approval Breakdown"}
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
