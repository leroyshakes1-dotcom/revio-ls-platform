"use client";

import React, { useState } from "react";
import { DollarSign, ShieldCheck, CheckCircle2, ArrowRight, Zap, Award, UploadCloud } from "lucide-react";
import { notifyOwner } from "@/lib/ownerNotifications";

export default function SellCarSection() {
  const [step, setStep] = useState(1);
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2023");
  const [mileage, setMileage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("Windhoek");
  const [photoUrl, setPhotoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitValuation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await notifyOwner({
        name,
        phone,
        type: "instant_offer",
        vehicleTitle: `${year} ${make} ${model} (${mileage} km)`,
        location: town,
        notes: `[REVIO-CERTIFIED-OFFER] Photo: ${photoUrl || "None"}`
      });

      setSubmitted(true);
    } catch (err) {
      // Fallback
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-[#1A202C] border border-[#2D3748] rounded-3xl p-6 sm:p-10 shadow-2xl text-left space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#2D3748] pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-revio-orange/15 text-revio-orange border border-revio-orange/30 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-current" /> Instant Dealer Bidding Engine
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            SELL YOUR VEHICLE IN 2 MINUTES — REVIO CERTIFIED
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Upload your car once. Verified Namibian dealerships compete and bid to give you the highest cash price. Free, safe, and zero obligation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#12161F] border border-[#2D3748] rounded-2xl text-center">
            <span className="text-xl font-black text-emerald-400 font-mono">100% FREE</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase">No Selling Fees</p>
          </div>
          <div className="p-3 bg-[#12161F] border border-[#2D3748] rounded-2xl text-center">
            <span className="text-xl font-black text-revio-orange font-mono">24 HRS</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase">Fast Instant EFT</p>
          </div>
        </div>
      </div>

      {/* Process Steps Infographic */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-5 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-2 relative overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-revio-orange/20 text-revio-orange font-black flex items-center justify-center text-sm border border-revio-orange/30">
            1
          </div>
          <h4 className="font-bold text-white text-sm">2-Min Car Upload</h4>
          <p className="text-zinc-400">Enter your make, model, year, and mileage. Add 1 optional photo.</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-2">
          <div className="w-8 h-8 rounded-xl bg-revio-orange/20 text-revio-orange font-black flex items-center justify-center text-sm border border-revio-orange/30">
            2
          </div>
          <h4 className="font-bold text-white text-sm">Dealers Bid For You</h4>
          <p className="text-zinc-400">Thousands of pre-approved dealers place cash bids on your vehicle.</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-2">
          <div className="w-8 h-8 rounded-xl bg-revio-orange/20 text-revio-orange font-black flex items-center justify-center text-sm border border-revio-orange/30">
            3
          </div>
          <h4 className="font-bold text-white text-sm">Revio Inspection</h4>
          <p className="text-zinc-400">We inspect your vehicle locally in Windhoek, Swakopmund, or Walvis Bay.</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center text-sm border border-emerald-500/30">
            4
          </div>
          <h4 className="font-bold text-white text-sm">Instant Payment</h4>
          <p className="text-zinc-400">Accept the top bid and receive instant EFT payment prior to vehicle handover.</p>
        </div>
      </div>

      {/* Interactive 2-Minute Seller Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#12161F] border border-[#2D3748] space-y-6">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-revio-orange" /> Request Your Instant Dealer Bids Now
        </h3>

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-2xl font-black text-white">Car Listing Dispatched to Verified Dealers!</h4>
            <p className="text-sm text-zinc-300 max-w-md mx-auto">
              Thank you, <strong className="text-white">{name}</strong>. Our team has received your <strong className="text-revio-orange">{year} {make} {model}</strong> submission and dispatches top cash bids directly to your phone: <strong className="text-white">{phone}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitValuation} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Make *</label>
                <select
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                >
                  {["Toyota", "Ford", "Volkswagen", "BMW", "Mercedes-Benz", "Porsche", "Land Rover", "Isuzu", "Nissan", "Hyundai", "Kia", "Audi"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Model & Variant *</label>
                <input
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Hilux 2.8 GD-6 / Ranger Raptor"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Model Year *</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                >
                  {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Current Mileage (km) *</label>
                <input
                  required
                  type="number"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="e.g. 45000"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Your Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johan Steenkamp"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">WhatsApp Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+264 81 123 4567"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-300 font-bold block mb-1">Photo URL (Optional)</label>
              <div className="relative">
                <UploadCloud className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="Paste an image link or photo URL"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl pl-10 pr-4 py-3 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-revio-orange hover:bg-orange-500 disabled:opacity-60 text-white font-extrabold text-xs rounded-2xl shadow-glow-orange transition-all flex items-center justify-center gap-2"
            >
              {submitting ? "Publishing to Dealers..." : "Get Free Instant Dealer Bids Now"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
