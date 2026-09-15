"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck, Phone, User, Mail, MapPin, MessageSquare, X } from "lucide-react";
import ConsentCheckbox from "@/components/legal/ConsentCheckbox";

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
  const [consent, setConsent] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please consent to the privacy policy to continue.");
      return;
    }
    setError(null);
    setSubmitted(true);

    try {
      // Dispatch personal owner notification via server API
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          email: email.trim(),
          phone: phone.trim() || "+264 81 684 3094",
          location,
          type: category === "diagnostic" ? "inspection" : "consultation",
          notes: `[Category: ${category.toUpperCase()}] ${notes.trim()}`
        })
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit consultation request');
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setSubmitted(false);
        onClose();
        setName("");
        setEmail("");
        setPhone("");
        setNotes("");
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Failed to submit. Please check your details and try again.");
      setSubmitted(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="w-full max-w-lg bg-[#1A202C] border border-[#2D3748] rounded-3xl shadow-2xl p-5 sm:p-8 relative space-y-6 text-left max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange shadow-glow-orange">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-white">Book Professional Consultation</h3>
            <p className="text-xs text-zinc-400">Direct 1-on-1 assistance with Revio automotive specialists in Namibia.</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-emerald-400 font-extrabold text-lg">Consultation Request Dispatched!</p>
            <p className="text-zinc-300 text-xs max-w-xs mx-auto">
              Our advisory team has received your request and will contact you directly on <strong className="text-white">{phone}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-red-300 text-xs font-bold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {[
                ["buying", "🚙 Vehicle Purchase"],
                ["selling", "💼 Sell / Trade-In"],
                ["diagnostic", "🛠️ 150-Pt Inspection"],
                ["valuation", "📊 Market Valuation"]
              ].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCategory(val as any)}
                  className={`p-3 rounded-2xl border font-bold text-xs text-left transition-all cursor-pointer ${
                    category === val
                      ? "border-revio-orange bg-revio-orange/15 text-revio-orange shadow-glow-orange"
                      : "border-[#2D3748] bg-[#12161F] text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Johan Steenkamp"
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-3 text-white text-base sm:text-xs font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Phone / WhatsApp *</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+264 81 123 4567"
                      className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-3 text-white text-base sm:text-xs font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="johan@gmail.com"
                      className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-3 text-white text-base sm:text-xs font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Location in Namibia</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-3 text-white text-base sm:text-xs font-bold focus:outline-none focus:border-revio-orange"
                  >
                    <option value="Windhoek">Windhoek (Central)</option>
                    <option value="Swakopmund">Swakopmund (Coastal)</option>
                    <option value="Walvis Bay">Walvis Bay</option>
                    <option value="Ondangwa">Ondangwa (Northern)</option>
                    <option value="Other">Other Region in Namibia</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Vehicle or Consultation Notes (Optional)</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specific vehicle model, budget range, or questions..."
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-2.5 text-white text-base sm:text-xs font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange resize-none"
                  />
                </div>
              </div>
            </div>

            <ConsentCheckbox checked={consent} onChange={setConsent} />

            <button
              type="submit"
              disabled={submitted}
              className="w-full py-4 sm:py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black font-heading uppercase tracking-wider text-xs sm:text-sm shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitted ? "Sending Advisory Request..." : "Confirm Free Consultation Request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
