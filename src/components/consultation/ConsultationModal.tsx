"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: "diagnostic" | "buying" | "selling" | "valuation";
}

export default function ConsultationModal({ isOpen, onClose, initialCategory = "buying" }: ConsultationModalProps) {
  const [category, setCategory] = useState(initialCategory);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("Windhoek");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setSubmitted(true);
    const { error: insertError } = await supabase.from("leads").insert([{
      name, email, phone, location, notes,
      source: "consultation", category,
      lead_type: "consultation", status: "new",
    }]);
    if (insertError) {
      setError("Failed to submit. Please try again.");
      setSubmitted(false); return;
    }
    setSuccess(true);
    setTimeout(() => { setSuccess(false); setSubmitted(false); onClose(); setName(""); setEmail(""); setPhone(""); setNotes(""); }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#0D1425] border border-[#1E2D45] rounded-2xl shadow-2xl p-6 relative space-y-5 text-left">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-white text-2xl leading-none font-bold">×</button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold text-lg">📋</div>
          <div>
            <h3 className="text-lg font-bold text-white">Book Professional Consultation</h3>
            <p className="text-xs text-zinc-400">Our team will contact you within 24 hours.</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-emerald-400 font-bold text-lg">Consultation Booked!</p>
            <p className="text-zinc-400 text-sm mt-1">We'll contact you shortly on {phone}.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-950/50 border border-red-700 rounded-xl text-red-400 text-sm">{error}</div>}

            <div className="grid grid-cols-2 gap-2">
              {[["diagnostic", "🛠️ Diagnostic"], ["buying", "🚙 Buying"], ["selling", "💼 Selling"], ["valuation", "📊 Valuation"]].map(([val, label]) => (
                <button key={val} type="button" onClick={() => setCategory(val as any)}
                  className={`p-2.5 rounded-xl border font-bold text-sm text-left transition-all ${category === val ? "border-revio-orange bg-orange-500/10 text-orange-400" : "border-zinc-700 text-zinc-400 hover:border-zinc-500"}`}>
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Full Name *</label>
                <input required value={name} onChange={e => setName(e.target.value)} placeholder="Johan Steenkamp"
                  className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                  className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Phone Number *</label>
                <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+264 81 ..."
                  className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">Location</label>
                <select value={location} onChange={e => setLocation(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm">
                  <option>Windhoek</option>
                  <option>Swakopmund</option>
                  <option>Walvis Bay</option>
                  <option>Ondangwa</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">Details / Questions</label>
              <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Tell us what you need help with..."
                className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm resize-none" />
            </div>

            <button type="submit" disabled={submitted}
              className="w-full py-3 bg-revio-orange hover:bg-orange-500 disabled:opacity-60 text-white font-bold rounded-xl transition-all active:scale-95">
              {submitted ? "Submitting..." : "Confirm Consultation"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
