"use client";

import React, { useState } from "react";
import { DollarSign, Mail, Phone, User, X, CheckCircle2, ShieldCheck, ChevronRight, Calculator, Download, FileText } from "lucide-react";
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

export function downloadFinanceReportPdf(data: {
  customerName: string;
  email: string;
  phone: string;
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
}) {
  const dateStr = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const financedPrincipal = Math.max(0, data.vehiclePrice - data.deposit - data.balloonNad);
  const depositPercent = Math.round((data.deposit / data.vehiclePrice) * 100) || 0;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Revio Automotive — Vehicle Finance & Ownership Statement</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #111827;
      background: #FFFFFF;
      margin: 0;
      padding: 36px;
      font-size: 13px;
      line-height: 1.5;
    }
    .header {
      border-bottom: 3px solid #FF5A36;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .brand-title {
      font-size: 24px;
      font-weight: 900;
      color: #111827;
      text-transform: uppercase;
      letter-spacing: -0.5px;
      margin: 0;
    }
    .brand-subtitle {
      font-size: 11px;
      font-weight: 800;
      color: #FF5A36;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .meta-box {
      text-align: right;
      font-size: 11px;
      color: #4B5563;
    }
    .card {
      background: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 18px;
    }
    .card-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      color: #374151;
      letter-spacing: 0.5px;
      margin-bottom: 10px;
      border-bottom: 1px solid #E5E7EB;
      padding-bottom: 6px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      font-size: 12px;
    }
    .row.highlight {
      font-weight: 800;
      color: #111827;
      font-size: 13px;
    }
    .row.total {
      font-size: 15px;
      font-weight: 900;
      color: #EA580C;
      border-top: 1px dashed #D1D5DB;
      padding-top: 8px;
      margin-top: 6px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      background: #FFF7ED;
      border: 1px solid #FFEDD5;
      color: #EA580C;
      border-radius: 6px;
      font-weight: 700;
      font-size: 10px;
      text-transform: uppercase;
    }
    .disclaimer {
      font-size: 10px;
      color: #6B7280;
      background: #F3F4F6;
      border-radius: 8px;
      padding: 12px;
      margin-top: 24px;
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand-title">Revio Automotive</h1>
      <span class="brand-subtitle">Namibia's Premier Certified Automotive Platform</span>
    </div>
    <div class="meta-box">
      <strong>Statement Date:</strong> ${dateStr}<br />
      <strong>Ref:</strong> NAM-FIN-${Math.floor(100000 + Math.random() * 900000)}<br />
      <strong>Location:</strong> Windhoek, Namibia
    </div>
  </div>

  <div class="card">
    <div class="card-title">Applicant Details</div>
    <div class="grid">
      <div>
        <div class="row"><span>Applicant Name:</span> <strong>${data.customerName || "Valued Client"}</strong></div>
        <div class="row"><span>Phone Number:</span> <strong>${data.phone || "—"}</strong></div>
      </div>
      <div>
        <div class="row"><span>Email Address:</span> <strong>${data.email || "—"}</strong></div>
        <div class="row"><span>Pre-Approval Status:</span> <span class="badge">Submitted for Review</span></div>
      </div>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="card-title">Vehicle Loan Structure</div>
      <div class="row"><span>Vehicle Purchase Price:</span> <span>N$ ${data.vehiclePrice.toLocaleString()}</span></div>
      <div class="row"><span>Deposit (${depositPercent}%):</span> <span>N$ ${data.deposit.toLocaleString()}</span></div>
      <div class="row"><span>Balloon Amount:</span> <span>N$ ${data.balloonNad.toLocaleString()}</span></div>
      <div class="row highlight"><span>Principal to Finance:</span> <span>N$ ${financedPrincipal.toLocaleString()}</span></div>
      <div class="row"><span>Interest Rate:</span> <span>${data.interestRate.toFixed(2)}% p.a.</span></div>
      <div class="row"><span>Term Duration:</span> <span>${data.loanTermMonths} Months</span></div>
      <div class="row total"><span>Monthly Installment:</span> <span>N$ ${data.monthlyInstallment.toLocaleString()} / mo</span></div>
    </div>

    <div class="card">
      <div class="card-title">Total Cost of Ownership (Namibia)</div>
      <div class="row"><span>Vehicle Installment:</span> <span>N$ ${data.monthlyInstallment.toLocaleString()}</span></div>
      <div class="row"><span>Estimated Fuel:</span> <span>N$ ${data.monthlyFuel.toLocaleString()}</span></div>
      <div class="row"><span>Maintenance & Wear:</span> <span>N$ ${data.monthlyMaintenance.toLocaleString()}</span></div>
      <div class="row"><span>Comprehensive Insurance:</span> <span>N$ ${data.monthlyInsurance.toLocaleString()}</span></div>
      <div class="row total" style="color: #059669;">
        <span>Total Monthly Running:</span> <span>N$ ${data.totalMonthlyOwnership.toLocaleString()} / mo</span>
      </div>
    </div>
  </div>

  <div class="disclaimer">
    <strong>Legal & NAMFISA Notice:</strong> Figures presented in this estimate are illustrative and calculated based on standard prime commercial lending metrics in Namibia. Revio Automotive CC is an automotive marketplace facilitator and not a registered credit provider under NAMFISA. Formal credit assessments and final approval terms are determined by partner banking institutions (FNB Namibia, Standard Bank, Bank Windhoek, Nedbank).
  </div>
</body>
</html>
  `;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 400);
  }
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
• Total Monthly Running Cost: N$ ${calculation.totalMonthlyOwnership.toLocaleString()} / mo (Fuel N$ ${calculation.monthlyFuel.toLocaleString()}, Ins N$ ${calculation.monthlyInsurance.toLocaleString()}, Maint N$ ${calculation.monthlyMaintenance.toLocaleString()})
• Customer Notes: ${notes || "None provided"}
    `.trim();

    try {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          email: email.trim(),
          phone: phone.trim() || "+264 81 684 3094",
          location: "Windhoek",
          type: "finance_application",
          vehicleTitle: `Finance Pre-Approval for N$ ${calculation.vehiclePrice.toLocaleString()}`,
          notes: calcBreakdown
        })
      }).catch((err) => console.warn("Submission notification fallback:", err));

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit estimate request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = () => {
    downloadFinanceReportPdf({
      customerName: name || "Valued Client",
      email: email || "customer@revio.com",
      phone: phone || "+264 81 123 4567",
      vehiclePrice: calculation.vehiclePrice,
      deposit: calculation.deposit,
      interestRate: calculation.interestRate,
      loanTermMonths: calculation.loanTermMonths,
      balloonNad: calculation.balloonNad,
      monthlyInstallment: calculation.monthlyInstallment,
      monthlyFuel: calculation.monthlyFuel,
      monthlyInsurance: calculation.monthlyInsurance,
      monthlyMaintenance: calculation.monthlyMaintenance,
      totalMonthlyOwnership: calculation.totalMonthlyOwnership,
    });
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
              <h3 className="text-2xl font-black text-white font-heading tracking-wide">Estimate Application Dispatched!</h3>
              <p className="text-xs text-zinc-300 max-w-sm mx-auto leading-relaxed">
                Thank you, <span className="text-white font-bold">{name}</span>. Your personalized finance breakdown for <span className="text-orange-400 font-bold font-tabular">N$ {calculation.vehiclePrice.toLocaleString()}</span> has been recorded and will be sent to <span className="text-white font-bold">{email || phone}</span>.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black font-heading uppercase tracking-wider text-xs shadow-ambient-glow flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Download className="w-4 h-4" /> Download Official PDF Statement
              </button>
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#2D3748] hover:bg-[#3B4252] text-zinc-300 font-bold text-xs border border-zinc-600 transition-all cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shadow-glow-orange">
                <Calculator className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white font-heading tracking-wide">Email & Download Finance PDF</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Receive your official Namibian bank installment and ownership breakdown.</p>
              </div>
            </div>

            {/* Calculation Summary Pill */}
            <div className="p-4 bg-[#12161F] border border-zinc-700/60 rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between items-center border-b border-zinc-700 pb-2">
                <span className="text-zinc-400 font-bold font-heading uppercase">Vehicle Purchase Price:</span>
                <span className="text-white font-extrabold font-tabular text-sm">{formatCurrency(calculation.vehiclePrice)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Estimated Monthly Installment:</span>
                <span className="text-orange-400 font-extrabold font-tabular">{formatCurrency(calculation.monthlyInstallment)} / mo</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">All-Inclusive Ownership Cost:</span>
                <span className="text-emerald-400 font-extrabold font-tabular">{formatCurrency(calculation.totalMonthlyOwnership)} / mo</span>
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
                  <User className="w-3.5 h-3.5 text-orange-400" /> Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johan Steenkamp"
                  className="w-full bg-[#12161F] border border-zinc-600 rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-orange-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-300 block mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-orange-400" /> Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+264 81 123 4567"
                    className="w-full bg-[#12161F] border border-zinc-600 rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300 block mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-orange-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="johan@gmail.com"
                    className="w-full bg-[#12161F] border border-zinc-600 rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-orange-400"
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
                  className="w-full bg-[#12161F] border border-zinc-600 rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-orange-400 resize-none"
                />
              </div>

              <ConsentCheckbox checked={consent} onChange={setConsent} />

              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black font-heading uppercase tracking-wider text-xs shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? "Sending Breakdown..." : "Submit Pre-Approval Application"}
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full py-2.5 rounded-xl bg-[#2D3748] hover:bg-[#3B4252] text-zinc-200 font-extrabold font-heading uppercase tracking-wider text-xs border border-zinc-600 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-revio-orange" /> Download Instant PDF Statement
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
