"use client";

import React, { useState } from "react";
import { Calculator, DollarSign, Fuel, ShieldAlert, Wrench, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { notifyStaff } from "@/lib/notifications";

interface FinanceCalculatorProps {
  initialPrice?: number;
}

export default function FinanceCalculator({ initialPrice = 1145000 }: FinanceCalculatorProps) {
  const [vehiclePrice, setVehiclePrice] = useState(initialPrice);
  const [deposit, setDeposit] = useState(Math.round(initialPrice * 0.1));
  const [interestRate, setInterestRate] = useState(11.0); // 11% default Namibian rate
  const [loanTermMonths, setLoanTermMonths] = useState(72); // 72 months default
  const [balloonPercent, setBalloonPercent] = useState(0);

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
  if (monthlyInterestRate > 0 && loanTermMonths > 0) {
    monthlyPayment =
      (principalToFinance *
        (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths))) /
      (Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1);
  } else if (loanTermMonths > 0) {
    monthlyPayment = principalToFinance / loanTermMonths;
  }

  // Balloon interest per month
  const monthlyBalloonInterest = balloonAmount * monthlyInterestRate;
  const totalMonthlyPayment = Math.round(monthlyPayment + monthlyBalloonInterest);
  const totalMonthlyOwnership = totalMonthlyPayment + monthlyFuel + monthlyMaintenance + monthlyInsurance;

  return (
    <div className="bg-dark-800/90 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-8 text-left shadow-2xl">
      <div className="flex items-center gap-3 border-b border-zinc-700/60 pb-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <Calculator className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-xl font-black text-white">Namibian Vehicle Finance & Ownership Cost Calculator</h3>
          <p className="text-xs text-zinc-400">
            Calculate monthly installments with 11% standard rate, deposit, balloon payment, and estimated running costs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sliders Form Column */}
        <div className="space-y-5">
          {/* Vehicle Price */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-zinc-300">Vehicle Purchase Price</span>
              <span className="text-orange-400">{formatCurrency(vehiclePrice)}</span>
            </div>
            <input
              type="range"
              min="100000"
              max="5000000"
              step="10000"
              value={vehiclePrice}
              onChange={(e) => setVehiclePrice(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          {/* Deposit */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-zinc-300">Deposit / Trade-in Value</span>
              <span className="text-emerald-400">{formatCurrency(deposit)} ({Math.round((deposit / vehiclePrice) * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max={vehiclePrice * 0.5}
              step="5000"
              value={deposit}
              onChange={(e) => setDeposit(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          {/* Loan Term & Interest */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 block">Loan Term (Months)</label>
              <select
                value={loanTermMonths}
                onChange={(e) => setLoanTermMonths(Number(e.target.value))}
                className="w-full bg-surface-card border border-surface-border text-white font-bold text-xs p-2.5 rounded-xl"
              >
                <option value={12}>12 Months (1 Year)</option>
                <option value={24}>24 Months (2 Years)</option>
                <option value={36}>36 Months (3 Years)</option>
                <option value={48}>48 Months (4 Years)</option>
                <option value={60}>60 Months (5 Years)</option>
                <option value={72}>72 Months (6 Years)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 block">Interest Rate (%)</label>
              <input
                type="number"
                step="0.25"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full bg-surface-card border border-surface-border text-white font-bold text-xs p-2.5 rounded-xl font-mono"
              />
            </div>
          </div>

          {/* Balloon Payment % */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-zinc-300">Balloon / Residual Payment</span>
              <span className="text-amber-400">{balloonPercent}% ({formatCurrency(balloonAmount)})</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              step="5"
              value={balloonPercent}
              onChange={(e) => setBalloonPercent(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <div className="pt-2 border-t border-zinc-800 space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Estimated Monthly Running Costs
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-zinc-500 text-[10px] block">Estimated Fuel</span>
                <input
                  type="number"
                  value={monthlyFuel}
                  onChange={(e) => setMonthlyFuel(Number(e.target.value))}
                  className="w-full bg-surface-card border border-surface-border text-white font-bold p-2 rounded-lg font-mono"
                />
              </div>
              <div>
                <span className="text-zinc-500 text-[10px] block">Maintenance</span>
                <input
                  type="number"
                  value={monthlyMaintenance}
                  onChange={(e) => setMonthlyMaintenance(Number(e.target.value))}
                  className="w-full bg-surface-card border border-surface-border text-white font-bold p-2 rounded-lg font-mono"
                />
              </div>
              <div>
                <span className="text-zinc-500 text-[10px] block">Insurance</span>
                <input
                  type="number"
                  value={monthlyInsurance}
                  onChange={(e) => setMonthlyInsurance(Number(e.target.value))}
                  className="w-full bg-surface-card border border-surface-border text-white font-bold p-2 rounded-lg font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Result Summary Column */}
        <div className="bg-surface-card border border-surface-border/80 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Estimated Vehicle Installment
              </span>
              <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                {formatCurrency(totalMonthlyPayment)} <span className="text-xs text-zinc-400 font-normal">/ month</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-dark-800 border border-zinc-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Vehicle Installment:</span>
                <span className="font-extrabold text-white">{formatCurrency(totalMonthlyPayment)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">+ Monthly Fuel:</span>
                <span className="font-extrabold text-zinc-300">{formatCurrency(monthlyFuel)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">+ Maintenance & Service:</span>
                <span className="font-extrabold text-zinc-300">{formatCurrency(monthlyMaintenance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">+ Insurance Estimate:</span>
                <span className="font-extrabold text-zinc-300">{formatCurrency(monthlyInsurance)}</span>
              </div>
              <div className="pt-2 border-t border-zinc-700 flex justify-between font-bold text-sm">
                <span className="text-orange-400">Total Ownership Cost:</span>
                <span className="text-orange-400 font-extrabold">{formatCurrency(totalMonthlyOwnership)} / mo</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={async () => {
                const name = prompt("Enter your Full Name for Finance Pre-Approval:");
                if (!name) return;
                const phone = prompt("Enter your Namibian Phone Number (+264...):");
                if (!phone) return;

                try {
                  const { supabase } = await import("@/lib/supabase");
                  await supabase.from('leads').insert([{
                    name,
                    phone,
                    type: "finance_application",
                    notes: `Finance Pre-Approval Request: Monthly Installment N$ ${totalMonthlyPayment.toLocaleString()} / mo over ${loanTermMonths} months @ ${interestRate}% rate. Deposit: N$ ${deposit.toLocaleString()}`
                  }]);
                } catch (e) {
                  console.error(e);
                }

                await notifyStaff({
                  type: "lead",
                  customerName: name,
                  phone,
                  vehicleTitle: `Finance Pre-Approval for N$ ${vehiclePrice.toLocaleString()}`,
                  notes: `Finance Pre-Approval Request: Monthly Installment N$ ${totalMonthlyPayment.toLocaleString()} / mo over ${loanTermMonths} months @ ${interestRate}% rate. Deposit: N$ ${deposit.toLocaleString()}`,
                });
                alert("Thank you! Your Finance Pre-Approval Application has been submitted to Revio Automotive Advisors.");
              }}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs rounded-xl shadow-ambient-glow transition-all flex items-center justify-center gap-2"
            >
              Apply for Pre-Approved Namibian Finance
              <ChevronRight className="w-4 h-4" />
            </button>
            <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
              ⚠️ <strong>Legal Disclaimer:</strong> Figures are estimates for budgeting purposes only. Actual interest rates, credit approvals, and monthly installments are determined upon formal loan application with authorized Namibian financial institutions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
