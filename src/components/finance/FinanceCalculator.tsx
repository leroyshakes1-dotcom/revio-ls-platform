"use client";

import React, { useState } from "react";
import { Calculator, ChevronRight, FileText, Landmark, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import FinanceQuoteModal from "./FinanceQuoteModal";

interface FinanceCalculatorProps {
  initialPrice?: number;
}

export default function FinanceCalculator({ initialPrice = 895000 }: FinanceCalculatorProps) {
  const [vehiclePrice, setVehiclePrice] = useState(initialPrice);
  const [deposit, setDeposit] = useState(Math.round(initialPrice * 0.1));
  const [interestRate, setInterestRate] = useState(11.0); // 11% default Namibian rate
  const [loanTermMonths, setLoanTermMonths] = useState(72); // 72 months default
  const [balloonPercent, setBalloonPercent] = useState(0);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);

  // Additional running costs
  const [monthlyFuel, setMonthlyFuel] = useState(2500);
  const [monthlyMaintenance, setMonthlyMaintenance] = useState(1200);
  const [monthlyInsurance, setMonthlyInsurance] = useState(1800);

  // Financial Calculations
  const depositPercent = vehiclePrice > 0 ? (deposit / vehiclePrice) * 100 : 10;
  const maxAllowedBalloonPercent = Math.max(0, 90 - Math.round(depositPercent));
  const effectiveBalloonPercent = Math.min(balloonPercent, maxAllowedBalloonPercent);
  const loanAmount = Math.max(0, vehiclePrice - deposit);
  const balloonAmount = (vehiclePrice * effectiveBalloonPercent) / 100;
  const principalToFinance = Math.max(0, loanAmount - balloonAmount);

  const monthlyInterestRate = interestRate / 100 / 12;
  let monthlyPayment = 0;

  if (monthlyInterestRate === 0) {
    monthlyPayment = principalToFinance / loanTermMonths;
  } else {
    monthlyPayment =
      (principalToFinance *
        (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths))) /
      (Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1);
  }

  // BUG-002 fix: Removed incorrect monthlyBalloonInterest addition.
  // The balloon amount is already excluded from principalToFinance, so monthly payments
  // only cover the amortized portion. The balloon itself is a lump sum due at term end.
  // Adding balloonAmount * monthlyInterestRate each month was double-charging interest.
  const totalMonthlyPayment = Math.round(monthlyPayment);

  // Total Ownership Cost (BUG-022 fix: clamp running costs to zero minimum)
  const totalMonthlyOwnership = totalMonthlyPayment + Math.max(0, monthlyFuel) + Math.max(0, monthlyMaintenance) + Math.max(0, monthlyInsurance);

  return (
    <div className="bg-[#1E2530] border border-[#3A4556] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#3A4556] pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-heading tracking-wide flex items-center gap-2">
            <Calculator className="w-6 h-6 text-revio-orange" /> Namibian Vehicle Finance & Cost of Ownership
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Calculate accurate installments, balloon structures, fuel, insurance, and running costs with real Namibian bank benchmarks.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Vehicle Price */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300 font-heading uppercase">Vehicle Purchase Price (NAD)</span>
              <span className="font-black text-revio-orange font-tabular text-sm">{formatCurrency(vehiclePrice)}</span>
            </div>
            <input
              type="range"
              min="40000"
              max="5000000"
              step="10000"
              value={vehiclePrice}
              onChange={(e) => {
                const val = Number(e.target.value);
                setVehiclePrice(val);
                setDeposit(Math.round(val * 0.1));
              }}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Deposit */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300 font-heading uppercase">Deposit / Trade-In (NAD)</span>
              <span className="font-black text-white font-tabular text-xs">
                {formatCurrency(deposit)} ({Math.round((deposit / vehiclePrice) * 100 || 0)}%)
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={vehiclePrice}
              step="5000"
              value={deposit}
              onChange={(e) => setDeposit(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Term and Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-zinc-300 font-heading uppercase">Loan Term Duration</span>
                <span className="font-black text-white font-tabular text-xs">{loanTermMonths} Months</span>
              </div>
              <select
                value={loanTermMonths}
                onChange={(e) => setLoanTermMonths(Number(e.target.value))}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-bold text-xs p-3 rounded-xl outline-none focus:border-revio-orange"
              >
                <option value={12}>12 Months (1 Year)</option>
                <option value={24}>24 Months (2 Years)</option>
                <option value={36}>36 Months (3 Years)</option>
                <option value={48}>48 Months (4 Years)</option>
                <option value={60}>60 Months (5 Years)</option>
                <option value={72}>72 Months (6 Years)</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-zinc-300 font-heading uppercase">Interest Rate (Prime +)</span>
                <span className="font-black text-white font-tabular text-xs">{interestRate.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="7.0"
                max="18.0"
                step="0.25"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Balloon Payment */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300 font-heading uppercase">Optional Balloon Payment (%)</span>
              <span className="font-black text-white font-tabular text-xs">
                {balloonPercent}% ({formatCurrency(balloonAmount)})
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              step="5"
              value={balloonPercent}
              onChange={(e) => setBalloonPercent(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Running Costs Section */}
          <div className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-3">
            <h4 className="text-xs font-black text-revio-orange uppercase tracking-wider font-heading">
              Estimated Monthly Running Costs in Namibia
            </h4>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Fuel / Month</label>
                <input
                  type="number"
                  value={monthlyFuel}
                  onChange={(e) => setMonthlyFuel(Number(e.target.value))}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-2.5 text-white font-tabular"
                />
              </div>
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Maintenance</label>
                <input
                  type="number"
                  value={monthlyMaintenance}
                  onChange={(e) => setMonthlyMaintenance(Number(e.target.value))}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-2.5 text-white font-tabular"
                />
              </div>
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Insurance</label>
                <input
                  type="number"
                  value={monthlyInsurance}
                  onChange={(e) => setMonthlyInsurance(Number(e.target.value))}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-2.5 text-white font-tabular"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-5 bg-[#12161F] border border-[#2D3748] p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block font-heading">
                Estimated Monthly Installment
              </span>
              <div className="text-4xl font-black text-revio-orange font-tabular mt-1">
                {formatCurrency(totalMonthlyPayment)}
                <span className="text-xs text-zinc-400 font-sans font-semibold"> / month</span>
              </div>
            </div>

            <div className="p-4 bg-[#1A202C] rounded-2xl border border-[#2D3748] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Total Financed Amount:</span>
                <span className="font-black text-white font-tabular">{formatCurrency(loanAmount)}</span>
              </div>
              {balloonAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-zinc-400">Balloon Payment (End of Term):</span>
                  <span className="font-black text-amber-400 font-tabular">{formatCurrency(balloonAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-zinc-400">Estimated Monthly Fuel:</span>
                <span className="font-black text-zinc-300 font-tabular">{formatCurrency(monthlyFuel)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Maintenance & Wear:</span>
                <span className="font-black text-zinc-300 font-tabular">{formatCurrency(monthlyMaintenance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Comprehensive Insurance:</span>
                <span className="font-black text-zinc-300 font-tabular">{formatCurrency(monthlyInsurance)}</span>
              </div>
              {/* BUG-013 fix: Renamed to "Monthly Cost of Ownership" — was misleadingly called "Total Cost of Ownership" */}
              <div className="pt-2 border-t border-[#2D3748] flex justify-between font-bold text-sm">
                <span className="text-emerald-400 font-heading uppercase">Est. Monthly Cost of Ownership:</span>
                <span className="text-emerald-400 font-black font-tabular">{formatCurrency(totalMonthlyOwnership)} / mo</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setQuoteModalOpen(true)}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black font-heading uppercase tracking-wider text-xs rounded-xl shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Email & Download Free PDF Pre-Approval Breakdown
              <ChevronRight className="w-4 h-4" />
            </button>
            <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
              ⚠️ <strong>Legal Notice:</strong> Figures are estimates for budgeting purposes only. Actual interest rates, credit approvals, and monthly installments are determined upon formal loan application with authorized Namibian financial institutions.
            </p>
          </div>
        </div>
      </div>

      <FinanceQuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        calculation={{
          vehiclePrice,
          deposit,
          interestRate,
          loanTermMonths,
          balloonNad: balloonAmount,
          monthlyInstallment: totalMonthlyPayment,
          monthlyFuel,
          monthlyInsurance,
          monthlyMaintenance,
          totalMonthlyOwnership
        }}
      />
    </div>
  );
}
