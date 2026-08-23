"use client";

import React, { useState } from "react";
import { DollarSign, ShieldCheck, CheckCircle2, ArrowRight, Zap, Award, UploadCloud, Camera } from "lucide-react";
import ConsentCheckbox from "@/components/legal/ConsentCheckbox";

export default function SellCarSection() {
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2024");
  const [mileage, setMileage] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("Windhoek");
  const [consent, setConsent] = useState(true);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoName(e.target.files[0].name);
    }
  };

  const handleSubmitValuation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please agree to the privacy policy to proceed.");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          phone: phone,
          make: make,
          model: model,
          year: year,
          mileage: mileage,
          asking_price: Number(askingPrice) || 0,
          town: town || "Windhoek",
          email: "",
          notes: `Attached Photo: ${photoName || "None"} | Town: ${town}`
        })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to submit valuation request');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-10 shadow-2xl text-left space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#4C566A] pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-revio-orange/15 text-revio-orange border border-revio-orange/30 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-current" /> Instant Dealer Bids & Private Valuation
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            SELL YOUR VEHICLE IN 2 MINUTES — REVIO CERTIFIED
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Upload your vehicle once. Verified Namibian dealerships compete to offer top cash prices, or list directly on the Revio Marketplace. 100% free with zero obligation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#2E3440] border border-[#4C566A] rounded-2xl text-center">
            <span className="text-xl font-black text-emerald-400 font-mono">100% FREE</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase">No Selling Fees</p>
          </div>
          <div className="p-3 bg-[#2E3440] border border-[#4C566A] rounded-2xl text-center">
            <span className="text-xl font-black text-revio-orange font-mono">24 HRS</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase">Fast Instant EFT</p>
          </div>
        </div>
      </div>

      {/* Interactive 2-Minute Seller Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#2E3440] border border-[#4C566A] space-y-6">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-revio-orange" /> Submit Vehicle for Instant Dealer Offers & Listing
        </h3>

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-black text-white">Valuation Request Submitted!</h4>
            <p className="text-xs text-zinc-300 max-w-md mx-auto leading-relaxed">
              Thank you, <strong className="text-white">{name}</strong>. Our team has received your <strong className="text-revio-orange">{year} {make} {model}</strong> submission (Asking N$ {Number(askingPrice).toLocaleString() || "Open"}) and will contact you at <strong className="text-white">{phone}</strong> within 24 hours with top dealer cash offers.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setModel("");
                setMileage("");
                setAskingPrice("");
              }}
              className="mt-4 px-5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Submit Another Vehicle
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitValuation} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Make *</label>
                <select
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                >
                  {["Toyota", "Ford", "Mercedes-Benz", "BMW", "KIA", "Foton", "Volkswagen", "Porsche", "Land Rover", "Isuzu", "Nissan", "Hyundai", "Audi"].map((m) => (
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
                  placeholder="e.g. Hilux 2.8 GD-6 / Ranger Raptor / GLC 200"
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Model Year *</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                >
                  {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Current Mileage (km) *</label>
                <input
                  required
                  type="number"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="e.g. 45000"
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Asking Price (N$) (Optional)</label>
                <input
                  type="number"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. 650000"
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-revio-orange font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Your Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johan Steenkamp"
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">WhatsApp Phone *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+264 81 123 4567"
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-400 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Town / Location in Namibia *</label>
                <select
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                >
                  <option value="Windhoek">Windhoek</option>
                  <option value="Swakopmund">Swakopmund</option>
                  <option value="Walvis Bay">Walvis Bay</option>
                  <option value="Ondangwa">Ondangwa</option>
                  <option value="Oshakati">Oshakati</option>
                  <option value="Otjiwarongo">Otjiwarongo</option>
                </select>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Upload Vehicle Photo (Optional)</label>
                <label className="flex items-center gap-2 w-full bg-[#3B4252] border border-dashed border-[#4C566A] hover:border-revio-orange rounded-xl p-2.5 text-zinc-300 cursor-pointer transition-colors">
                  <Camera className="w-4 h-4 text-revio-orange" />
                  <span className="truncate text-xs">{photoName || "Select front 3/4 or side photo..."}</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-red-400 text-xs font-bold">
                {error}
              </div>
            )}

            <ConsentCheckbox checked={consent} onChange={setConsent} />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black text-xs sm:text-sm rounded-xl shadow-glow-orange flex items-center justify-center gap-2 cursor-pointer transition-all uppercase tracking-wider"
            >
              {submitting ? "Submitting Valuation Request..." : "Get Instant Dealer Cash Offers & Listing Evaluation"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
