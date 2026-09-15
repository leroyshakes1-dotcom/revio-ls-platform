"use client";

import React, { useState } from "react";
import { DollarSign, ShieldCheck, CheckCircle2, ArrowRight, Zap, Award, UploadCloud, Camera, Sparkles } from "lucide-react";
import ConsentCheckbox from "@/components/legal/ConsentCheckbox";
import ImageUploader from "@/components/common/ImageUploader";

export default function SellCarSection() {
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2024");
  const [mileage, setMileage] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [town, setTown] = useState("Windhoek");
  const [consent, setConsent] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitValuation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please agree to the terms and privacy policy to proceed.");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          make,
          model: model.trim(),
          year,
          mileage,
          asking_price: Number(askingPrice) || 0,
          town: town || "Windhoek",
          photo_urls: photos,
          notes: `Valuation Request for ${year} ${make} ${model} | Location: ${town} | Photos Attached: ${photos.length}`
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
    <section className="bg-[#1E2530] border border-[#3A4556] rounded-3xl p-6 sm:p-10 shadow-2xl text-left space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#3A4556] pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-revio-orange/15 text-revio-orange border border-revio-orange/30 text-xs font-black uppercase font-heading tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-current" /> Instant Dealer Bids & Private Valuation
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white font-heading tracking-wide">
            SELL YOUR VEHICLE — REVIO CERTIFIED VALUATION & CASH OFFERS
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Upload your vehicle details and multiple angle photos. Verified Namibian dealerships compete with top cash offers, or list directly on the Revio Marketplace with certified buyer trust.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="p-3 bg-[#12161F] border border-[#2D3748] rounded-2xl text-center flex-1 sm:flex-initial">
            <span className="text-xl font-black text-emerald-400 font-tabular">100% FREE</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase font-heading">Zero Fees</p>
          </div>
          <div className="p-3 bg-[#12161F] border border-[#2D3748] rounded-2xl text-center flex-1 sm:flex-initial">
            <span className="text-xl font-black text-revio-orange font-tabular">24 HRS</span>
            <p className="text-[10px] text-zinc-400 font-bold uppercase font-heading">Fast EFT Payout</p>
          </div>
        </div>
      </div>

      {/* Interactive Seller Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#12161F] border border-[#2D3748] space-y-6">
        <h3 className="text-lg font-black text-white font-heading tracking-wide flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-revio-orange" /> Submit Vehicle for Instant Dealer Offers & Listing
        </h3>

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-glow-orange">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-black text-white font-heading">Valuation Request Submitted!</h4>
            <p className="text-xs text-zinc-300 max-w-md mx-auto leading-relaxed">
              Thank you, <strong className="text-white">{name}</strong>. Our team has received your <strong className="text-revio-orange">{year} {make} {model}</strong> submission ({photos.length} photos attached) and will contact you on <strong className="text-white">{phone}</strong> within 24 hours with competitive dealer offers.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setModel("");
                setMileage("");
                setAskingPrice("");
                setEmail("");
                setPhotos([]);
              }}
              className="mt-4 px-6 py-3 bg-revio-orange hover:bg-orange-600 text-white font-black font-heading uppercase tracking-wider text-xs rounded-xl cursor-pointer shadow-ambient-glow"
            >
              Submit Another Vehicle
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitValuation} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Make *</label>
                <select
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-bold text-base sm:text-xs focus:outline-none focus:border-revio-orange"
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
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Model Year *</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-bold text-base sm:text-xs focus:outline-none focus:border-revio-orange"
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
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange font-tabular"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Asking Price (N$) (Optional)</label>
                <input
                  type="number"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. 650000"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange font-tabular"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Town / Location in Namibia *</label>
                <select
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-bold text-base sm:text-xs focus:outline-none focus:border-revio-orange"
                >
                  <option value="Windhoek">Windhoek (Central)</option>
                  <option value="Swakopmund">Swakopmund (Coastal)</option>
                  <option value="Walvis Bay">Walvis Bay</option>
                  <option value="Ondangwa">Ondangwa (Northern)</option>
                  <option value="Oshakati">Oshakati</option>
                  <option value="Otjiwarongo">Otjiwarongo</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Your Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johan Steenkamp"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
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
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. johan@example.com"
                  className="w-full bg-[#1A202C] border border-[#2D3748] rounded-xl p-3 text-white font-medium text-base sm:text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            {/* Multi-Photo Uploader with Angle Guides */}
            <div className="pt-2">
              <ImageUploader images={photos} onChange={setPhotos} maxImages={10} />
            </div>

            {error && (
              <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-red-400 text-xs font-bold">
                {error}
              </div>
            )}

            <ConsentCheckbox 
              checked={consent} 
              onChange={setConsent} 
              label="I agree to the terms and privacy policy, and authorize Revio Automotive to review my vehicle details and uploaded photos for dealer valuation and listing offers."
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black font-heading text-sm rounded-xl shadow-glow-orange flex items-center justify-center gap-2 cursor-pointer transition-all uppercase tracking-wider"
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
