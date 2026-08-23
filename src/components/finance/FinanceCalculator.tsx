"use client";

import React, { useState } from "react";
import { Calculator, ChevronRight } from "lucide-react";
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
  const loanAmount = Math.max(0, vehiclePrice - deposit);
  const balloonAmount = (vehiclePrice * balloonPercent) / 100;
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

  // Monthly balloon interest
  const monthlyBalloonInterest = balloonAmount * monthlyInterestRate;
  const totalMonthlyPayment = Math.round(monthlyPayment + monthlyBalloonInterest);

  // Total Ownership Cost
  const totalMonthlyOwnership = totalMonthlyPayment + monthlyFuel + monthlyMaintenance + monthlyInsurance;

  return (
    <div className="bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-orange-400" /> Namibian Vehicle Finance & Cost of Ownership
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Calculate accurate installments, balloon structures, fuel, insurance, and running costs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Vehicle Price */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300">Vehicle Purchase Price (NAD)</span>
              <span className="font-extrabold text-orange-400 font-mono text-sm">{formatCurrency(vehiclePrice)}</span>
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
              <span className="font-bold text-zinc-300">Deposit / Trade-In (NAD)</span>
              <span className="font-extrabold text-white font-mono text-xs">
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
                <span className="font-bold text-zinc-300">Loan Term</span>
                <span className="font-extrabold text-white font-mono text-xs">{loanTermMonths} Months</span>
              </div>
              <select
                value={loanTermMonths}
                onChange={(e) => setLoanTermMonths(Number(e.target.value))}
                className="w-full bg-[#2E3440] border border-[#4C566A] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-orange-400"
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
                <span className="font-bold text-zinc-300">Interest Rate (Prime +)</span>
                <span className="font-extrabold text-white font-mono text-xs">{interestRate.toFixed(1)}%</span>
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
              <span className="font-bold text-zinc-300">Optional Balloon Payment (%)</span>
              <span className="font-extrabold text-white font-mono text-xs">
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
          <div className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] space-y-3">
            <h4 className="text-xs font-black text-orange-400 uppercase tracking-wider">
              Estimated Monthly Running Costs in Namibia
            </h4>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Fuel / Month</label>
                <input
                  type="number"
                  value={monthlyFuel}
                  onChange={(e) => setMonthlyFuel(Number(e.target.value))}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Maintenance</label>
                <input
                  type="number"
                  value={monthlyMaintenance}
                  onChange={(e) => setMonthlyMaintenance(Number(e.target.value))}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-zinc-400 font-bold block mb-1">Insurance</label>
                <input
                  type="number"
                  value={monthlyInsurance}
                  onChange={(e) => setMonthlyInsurance(Number(e.target.value))}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-5 bg-[#2E3440] border border-[#4C566A] p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Estimated Monthly Installment</span>
              <div className="text-3xl sm:text-4xl font-black text-orange-400 font-mono mt-1">
                {formatCurrency(totalMonthlyPayment)}
                <span className="text-xs text-zinc-400 font-sans font-semibold"> / month</span>
              </div>
            </div>

            <div className="p-4 bg-[#3B4252] rounded-2xl border border-[#4C566A] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Total Financed Amount:</span>
                <span className="font-extrabold text-white font-mono">{formatCurrency(loanAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Estimated Monthly Fuel:</span>
                <span className="font-extrabold text-zinc-300 font-mono">{formatCurrency(monthlyFuel)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Maintenance & Wear:</span>
                <span className="font-extrabold text-zinc-300 font-mono">{formatCurrency(monthlyMaintenance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Comprehensive Insurance:</span>
                <span className="font-extrabold text-zinc-300 font-mono">{formatCurrency(monthlyInsurance)}</span>
              </div>
              <div className="pt-2 border-t border-[#4C566A] flex justify-between font-bold text-sm">
                <span className="text-emerald-400">Total Monthly Cost of Ownership:</span>
                <span className="text-emerald-400 font-extrabold font-mono">{formatCurrency(totalMonthlyOwnership)} / mo</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setQuoteModalOpen(true)}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs rounded-xl shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Email Me My Free Estimate & Pre-Approval Breakdown
              <ChevronRight className="w-4 h-4" />
            </button>
            <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
              ⚠️ <strong>Legal Disclaimer:</strong> Figures are estimates for budgeting purposes only. Actual interest rates, credit approvals, and monthly installments are determined upon formal loan application with authorized Namibian financial institutions.
            </p>
            <p className="text-[10px] text-zinc-500 text-center leading-relaxed">
              Revio Automotive CC is not a registered credit provider, financial services provider, or financial advisor under the Namibia Financial Institutions Supervisory Authority (NAMFISA) or the Bank of Namibia. Pre-approval applications submitted through this calculator are forwarded to authorized Namibian banking institutions for independent credit assessment.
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
