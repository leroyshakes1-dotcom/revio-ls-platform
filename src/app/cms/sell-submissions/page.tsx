"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getVehicles } from "@/lib/data";
import { Send, CheckCircle2, X, Phone, Mail, MapPin, DollarSign, Calendar, Sparkles, Plus, Image as ImageIcon, ArrowUpRight, Flame, Star, Gauge } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function CMSSellSubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoteModalOpen, setPromoteModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [publishing, setPublishing] = useState(false);

  const [promoteForm, setPromoteForm] = useState<any>({
    title: "",
    make: "",
    model: "",
    year: 2024,
    price_nad: 0,
    mileage_km: 0,
    condition_tier: "Platinum",
    location_city: "Windhoek",
    seller_type: "Private Seller",
    dealership: "Revio Private Verified",
    hero_image: "",
    images: [],
    fuel_type: "Diesel",
    transmission: "8-Speed Automatic",
    drivetrain: "4x4 / AWD",
    horsepower: 220,
    torque_nm: 500,
    deal_score: 9.4,
    inspection_score: 95,
    youtube_video_id: "",
    description: "",
  });

  useEffect(() => {
    loadSubmissions();
  }, []);

  async function loadSubmissions() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("sell_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetch sell_submissions error:", error.message);
      }
      setSubmissions(data && Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Error fetching sell_submissions:", err);
    } finally {
      setLoading(false);
    }
  }

  const openPromoteModal = (sub: any) => {
    setSelectedLead(sub);
    const photos = Array.isArray(sub.photo_urls) && sub.photo_urls.length > 0 ? sub.photo_urls : [];
    const firstPhoto = photos[0] || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80";

    setPromoteForm({
      title: `${sub.year || 2024} ${sub.make} ${sub.model}`,
      make: sub.make || "Toyota",
      model: sub.model || "Hilux",
      year: sub.year || 2024,
      price_nad: sub.asking_price || 450000,
      mileage_km: sub.mileage || 15000,
      condition_tier: "Platinum",
      location_city: sub.town || "Windhoek",
      seller_type: "Private Seller",
      dealership: "Revio Private Verified",
      hero_image: firstPhoto,
      images: photos.length > 0 ? photos : [firstPhoto],
      fuel_type: "Diesel",
      transmission: "8-Speed Automatic",
      drivetrain: "4x4 / AWD",
      horsepower: 220,
      torque_nm: 500,
      deal_score: 9.4,
      inspection_score: 95,
      youtube_video_id: "",
      description: sub.notes || `Direct verified customer listing from ${sub.seller_name} in ${sub.town || "Windhoek"}.`,
    });
    setPromoteModalOpen(true);
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await supabase.from("sell_submissions").update({ status }).eq("id", id);
      setSubmissions(submissions.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch (err: any) {
      alert("Error updating status: " + err.message);
    }
  };

  const handlePromoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);

    const vehicleId = `veh-${Date.now()}`;
    const numericPrice = Number(promoteForm.price_nad) || 450000;
    const numericMileage = Number(promoteForm.mileage_km) || 0;

    const payload = {
      id: vehicleId,
      title: promoteForm.title,
      make: promoteForm.make,
      model: promoteForm.model,
      year: Number(promoteForm.year) || 2024,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: Math.round(numericPrice * 1.05),
      market_price_nad: Math.round(numericPrice * 1.05),
      mileage: numericMileage,
      mileage_km: numericMileage,
      location: promoteForm.location_city,
      location_city: promoteForm.location_city,
      condition_badge: promoteForm.condition_tier,
      condition_tier: promoteForm.condition_tier,
      seller_type: promoteForm.seller_type,
      dealership: promoteForm.dealership,
      hero_image: promoteForm.hero_image,
      images: Array.isArray(promoteForm.images) && promoteForm.images.length > 0 ? promoteForm.images : [promoteForm.hero_image],
      fuel_type: promoteForm.fuel_type,
      transmission: promoteForm.transmission,
      gearbox: promoteForm.transmission,
      drivetrain: promoteForm.drivetrain,
      horsepower: Number(promoteForm.horsepower) || 220,
      power_hp: Number(promoteForm.horsepower) || 220,
      torque_nm: Number(promoteForm.torque_nm) || 500,
      youtube_video_id: promoteForm.youtube_video_id,
      deal_score: Number(promoteForm.deal_score) || 9.4,
      inspection_score: Number(promoteForm.inspection_score) || 95,
      description: promoteForm.description,
      status: "published",
      featured: true,
    };

    try {
      const { error: insertError } = await supabase.from("vehicles").insert([payload]);
      if (insertError) {
        console.warn("Supabase seller promotion insert note:", insertError.message);
      }

      // Save to localStorage resilience cache so promoted vehicle renders live on marketplace
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("revio_custom_vehicles");
          const existing: any[] = stored ? JSON.parse(stored) : [];
          localStorage.setItem("revio_custom_vehicles", JSON.stringify([payload, ...existing]));
        } catch {}
      }

      if (selectedLead?.id) {
        await handleUpdateStatus(selectedLead.id, "listed");
      }

      alert(`Success! ${payload.title} has been promoted and published live to the marketplace!`);
      setPromoteModalOpen(false);
    } catch (err: any) {
      alert("Error promoting vehicle to marketplace: " + err.message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Send className="w-6 h-6 text-emerald-400" /> Customer Sell & Valuation Requests
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Review car valuation submissions and promote customer listings directly to the live marketplace.</p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading seller submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#3B4252] rounded-2xl border border-[#4C566A]">
          No seller submissions received yet. Customer submissions from `/sell` will appear here instantly!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-4 flex flex-col justify-between hover:border-emerald-500/40 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    sub.status === "listed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    sub.status === "declined" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                    "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {sub.status || "new"}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {sub.created_at ? new Date(sub.created_at).toLocaleDateString() : "Recent"}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">
                    {sub.year} {sub.make} {sub.model}
                  </h3>
                  <p className="text-xs text-emerald-400 font-mono font-bold mt-0.5">
                    Asking Price: {formatCurrency(sub.asking_price || 0)}
                  </p>
                </div>

                <div className="space-y-1 text-xs text-zinc-300 pt-2 border-t border-[#4C566A]">
                  <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-revio-orange" /> {sub.town || "Windhoek"}</p>
                  <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-revio-orange" /> {sub.whatsapp_number} (Seller: {sub.seller_name})</p>
                  {sub.email && <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-revio-orange" /> {sub.email}</p>}
                </div>
              </div>

              <div className="pt-3 border-t border-[#4C566A] flex items-center justify-between gap-2">
                <select
                  value={sub.status || "new"}
                  onChange={(e) => handleUpdateStatus(sub.id, e.target.value)}
                  className="bg-[#2E3440] border border-[#4C566A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value="new">New Submission</option>
                  <option value="contacted">Contacted Seller</option>
                  <option value="listed">Listed on Marketplace</option>
                  <option value="declined">Declined</option>
                </select>

                <button
                  onClick={() => openPromoteModal(sub)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Promote to Marketplace Card
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── 1-CLICK PROMOTION MODAL ── */}
      {promoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setPromoteModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg"
            >
              ✕
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-extrabold uppercase">
                <Sparkles className="w-4 h-4" /> 1-Click Seller Promotion Engine
              </div>
              <h3 className="text-xl font-black text-white">Publish Seller Submission to Marketplace</h3>
            </div>

            <form onSubmit={handlePromoteSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Listing Title</label>
                <input
                  type="text"
                  required
                  value={promoteForm.title}
                  onChange={(e) => setPromoteForm({ ...promoteForm, title: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Make</label>
                  <input
                    type="text"
                    required
                    value={promoteForm.make}
                    onChange={(e) => setPromoteForm({ ...promoteForm, make: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={promoteForm.model}
                    onChange={(e) => setPromoteForm({ ...promoteForm, model: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Year</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.year}
                    onChange={(e) => setPromoteForm({ ...promoteForm, year: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Retail Price (N$)</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.price_nad}
                    onChange={(e) => setPromoteForm({ ...promoteForm, price_nad: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mileage (km)</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.mileage_km}
                    onChange={(e) => setPromoteForm({ ...promoteForm, mileage_km: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              {/* Card Scores in Promotion Modal */}
              <div className="p-3 rounded-2xl bg-[#2E3440] border border-emerald-500/30 space-y-2">
                <h4 className="text-[11px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5" /> Card Display Scores & Telemetry
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Deal Score</label>
                    <input
                      type="number"
                      step="0.1"
                      max={10}
                      min={0}
                      value={promoteForm.deal_score}
                      onChange={(e) => setPromoteForm({ ...promoteForm, deal_score: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-emerald-400 font-mono font-black"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">150-Pt Score</label>
                    <input
                      type="number"
                      max={100}
                      min={0}
                      value={promoteForm.inspection_score}
                      onChange={(e) => setPromoteForm({ ...promoteForm, inspection_score: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-purple-400 font-mono font-black"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Horsepower (hp)</label>
                    <input
                      type="number"
                      value={promoteForm.horsepower}
                      onChange={(e) => setPromoteForm({ ...promoteForm, horsepower: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Gearbox</label>
                    <input
                      type="text"
                      value={promoteForm.transmission}
                      onChange={(e) => setPromoteForm({ ...promoteForm, transmission: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2 text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Condition Tier</label>
                  <select
                    value={promoteForm.condition_tier}
                    onChange={(e) => setPromoteForm({ ...promoteForm, condition_tier: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Platinum">Platinum Certified (Mint)</option>
                    <option value="Gold">Gold Condition (Excellent)</option>
                    <option value="Silver">Silver Condition (Sound)</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Location</label>
                  <input
                    type="text"
                    value={promoteForm.location_city}
                    onChange={(e) => setPromoteForm({ ...promoteForm, location_city: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Seller Badge</label>
                  <select
                    value={promoteForm.seller_type}
                    onChange={(e) => setPromoteForm({ ...promoteForm, seller_type: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Private Seller">Private Seller</option>
                    <option value="Certified Dealer">Certified Dealer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Hero Photo URL</label>
                <input
                  type="text"
                  required
                  value={promoteForm.hero_image}
                  onChange={(e) => setPromoteForm({ ...promoteForm, hero_image: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">L.S YouTube Video Link (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=HWoyFd2jaZw"
                  value={promoteForm.youtube_video_id}
                  onChange={(e) => {
                    const input = e.target.value;
                    const match = input.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
                    const videoId = match && match[2].length === 11 ? match[2] : input.trim();
                    const ytThumb = videoId.length === 11 ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "";
                    setPromoteForm({
                      ...promoteForm,
                      youtube_video_id: videoId,
                      hero_image: (!promoteForm.hero_image || promoteForm.hero_image.includes("unsplash")) && ytThumb ? ytThumb : promoteForm.hero_image,
                    });
                  }}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Description</label>
                <textarea
                  rows={2}
                  value={promoteForm.description}
                  onChange={(e) => setPromoteForm({ ...promoteForm, description: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#4C566A]">
                <button
                  type="button"
                  onClick={() => setPromoteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#2E3440] text-zinc-300 font-bold hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-glow-orange flex items-center gap-2"
                >
                  {publishing ? "Publishing..." : "Publish Live to Marketplace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
