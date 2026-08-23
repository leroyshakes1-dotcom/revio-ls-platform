"use client";

import React, { useEffect, useState } from "react";
import { getVehicles } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Car, Plus, Trash2, Edit3, ShieldCheck, Check, Search, Star, Eye, X, CheckCircle2, Sparkles, Filter, Gauge, Flame } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import ImageUploader from "@/components/common/ImageUploader";

const EMPTY_FORM = {
  title: "",
  make: "Toyota",
  model: "Hilux",
  year: 2024,
  price_nad: 650000,
  market_price_nad: 690000,
  mileage_km: 15000,
  condition_tier: "Platinum",
  dealership: "Indongo Toyota Windhoek",
  location_city: "Windhoek",
  fuel_type: "Diesel",
  transmission: "8-Speed Automatic",
  drivetrain: "4x4 / AWD",
  body_type: "Bakkie / Pickup",
  horsepower: 220,
  torque_nm: 500,
  engine: "2.8L GD-6 Turbo Diesel",
  fuel_consumption: "7.6 L/100km",
  deal_score: 9.4,
  inspection_score: 95,
  seller_type: "Certified Dealer",
  listing_type: "used",
  hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
  youtube_video_id: "",
  description: "Revio Certified vehicle in top mechanical condition. Features L.S Performance video inspection and verification.",
  featured: false,
};

export default function CMSListingsPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>(EMPTY_FORM);

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    setLoading(true);
    const data = await getVehicles();
    setVehicles(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  const openNew = () => {
    setFormData(EMPTY_FORM);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (v: any) => {
    setFormData({
      ...v,
      price_nad: v.price_nad || v.price || 650000,
      market_price_nad: v.market_price_nad || v.market_price || 690000,
      mileage_km: v.mileage_km || v.mileage || 15000,
      location_city: v.location_city || v.location || "Windhoek",
      condition_tier: v.condition_tier || v.conditionBadge || "Platinum",
      transmission: v.gearbox || v.transmission || "Automatic",
      fuel_type: v.fuel_type || v.fuelType || "Diesel",
      drivetrain: v.drivetrain || "4x4 / AWD",
      horsepower: v.power_hp || v.horsepower || 220,
      torque_nm: v.torque_nm || 500,
      engine: v.engine || "2.8L GD-6 Turbo Diesel",
      fuel_consumption: v.fuel_consumption || "7.6 L/100km",
      deal_score: v.deal_score || v.dealScore || 9.4,
      inspection_score: v.inspection_score || v.inspectionScore || 95,
      description: v.description || "",
      youtube_video_id: v.youtube_video_id || "",
      hero_image: v.hero_image || v.heroImage || "",
    });
    setEditId(v.id);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const numericPrice = Number(formData.price_nad) || 0;
    const numericMarketPrice = Number(formData.market_price_nad) || Math.round(numericPrice * 1.05);
    const numericMileage = Number(formData.mileage_km) || 0;
    const numericHp = Number(formData.horsepower) || 200;

    const payload = {
      title: formData.title || `${formData.year} ${formData.make} ${formData.model}`,
      make: formData.make,
      model: formData.model,
      year: Number(formData.year) || 2024,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: numericMarketPrice,
      market_price_nad: numericMarketPrice,
      mileage: numericMileage,
      mileage_km: numericMileage,
      location: formData.location_city,
      location_city: formData.location_city,
      dealership: formData.dealership,
      fuel_type: formData.fuel_type,
      transmission: formData.transmission,
      gearbox: formData.transmission,
      drivetrain: formData.drivetrain,
      body_type: formData.body_type,
      horsepower: numericHp,
      power_hp: numericHp,
      torque_nm: Number(formData.torque_nm) || 500,
      engine: formData.engine,
      fuel_consumption: formData.fuel_consumption,
      condition_badge: formData.condition_tier,
      condition_tier: formData.condition_tier,
      seller_type: formData.seller_type,
      listing_type: formData.listing_type,
      hero_image: formData.hero_image,
      images: Array.isArray(formData.images) && formData.images.length > 0 ? formData.images : [formData.hero_image],
      youtube_video_id: formData.youtube_video_id,
      deal_score: Number(formData.deal_score) || 9.4,
      inspection_score: Number(formData.inspection_score) || 95,
      description: formData.description,
      featured: formData.featured,
      status: "published",
    };

    const targetId = editId || `veh-${Date.now()}`;
    const newVehicleObj = { ...payload, id: targetId };

    try {
      if (editId) {
        const { error } = await supabase.from("vehicles").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("vehicles").insert([newVehicleObj]);
        if (error) throw error;
      }
    } catch (err: any) {
      console.warn("Supabase vehicle save note:", err);
      alert("Error saving vehicle listing: " + (err.message || "Unknown error"));
      setSaving(false);
      return;
    }

    // Save to localStorage resilience cache so marketplace immediately displays it
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_vehicles");
        const existing: any[] = stored ? JSON.parse(stored) : [];
        const updated = editId
          ? existing.map((v) => (v.id === editId ? { ...v, ...newVehicleObj } : v))
          : [newVehicleObj, ...existing];
        localStorage.setItem("revio_custom_vehicles", JSON.stringify(updated));
      } catch {}
    }

    alert(editId ? "Vehicle listing updated successfully!" : "New vehicle listing created & published live!");
    setModalOpen(false);
    loadVehicles();
    setSaving(false);
  };

  const handleToggleFeatured = async (v: any) => {
    try {
      const updated = !v.featured;
      const { error } = await supabase.from("vehicles").update({ featured: updated }).eq("id", v.id);
      if (error) throw error;
      setVehicles(vehicles.map((item) => (item.id === v.id ? { ...item, featured: updated } : item)));
    } catch (err: any) {
      alert("Error updating featured status: " + err.message);
    }
  };

  const handleToggleSold = async (v: any) => {
    try {
      const isSold = v.status === "sold" || v.sold;
      const newStatus = isSold ? "published" : "sold";
      const { error } = await supabase.from("vehicles").update({ status: newStatus, sold: !isSold }).eq("id", v.id);
      if (error) throw error;
      setVehicles(vehicles.map((item) => (item.id === v.id ? { ...item, status: newStatus, sold: !isSold } : item)));
    } catch (err: any) {
      alert("Error updating sold status: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this listing?")) return;
    try {
      const { error } = await supabase.from("vehicles").delete().eq("id", id);
      if (error) throw error;
    } catch (err: any) {
      alert("Error deleting listing: " + err.message);
      return;
    }

    const updated = vehicles.filter((v) => v.id !== id);
    setVehicles(updated);
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_vehicles");
        const existing: any[] = stored ? JSON.parse(stored) : [];
        localStorage.setItem("revio_custom_vehicles", JSON.stringify(existing.filter((v: any) => v.id !== id)));
      } catch {}
    }
  };

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const filtered = safeVehicles.filter(
    (v) =>
      (v.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.make || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.model || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.location_city || v.location || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Car className="w-6 h-6 text-revio-orange" /> Vehicle Inventory & Telemetry Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage card scores, video reviews, horsepower, gearbox, and retail pricing.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Listing
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search by title, make, model, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {/* Listings Table */}
      <div className="bg-[#3B4252] rounded-3xl border border-[#4C566A] overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-12 text-center text-zinc-400 font-bold">Loading inventory listings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-zinc-400">No vehicle listings found. Click "Create New Listing" to publish a car!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2E3440] text-zinc-400 uppercase text-[10px] font-black border-b border-[#4C566A]">
                <tr>
                  <th className="p-4">Vehicle Specs</th>
                  <th className="p-4">Year & Mileage</th>
                  <th className="p-4">Retail Price (N$)</th>
                  <th className="p-4">Deal / Insp. Score</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4C566A] text-zinc-300">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-[#434C5E]/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-3">
                      <div className="w-12 h-9 rounded-lg bg-[#2E3440] overflow-hidden flex-shrink-0 relative border border-[#4C566A]">
                        {v.youtube_video_id ? (
                          <img src={`https://img.youtube.com/vi/${v.youtube_video_id}/maxresdefault.jpg`} alt="" className="w-full h-full object-cover" />
                        ) : v.heroImage || v.hero_image ? (
                          <img src={v.heroImage || v.hero_image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Car className="w-4 h-4 text-revio-orange m-auto" />
                        )}
                      </div>
                      <div>
                        <span className="block font-extrabold">{v.title}</span>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-400 pt-0.5">
                          <span>{v.transmission || v.gearbox || "Auto"}</span>
                          <span>·</span>
                          <span>{v.horsepower || v.power_hp || 200} hp</span>
                          {v.youtube_video_id && (
                            <span className="text-red-400 font-mono font-bold flex items-center gap-0.5">
                              ▶ Video Linked
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-bold">{v.year} Model</p>
                      <p className="text-[10px] text-zinc-400 font-mono">{formatNumber(v.mileage_km || v.mileage || 0)} km</p>
                    </td>
                    <td className="p-4 font-mono font-bold text-white">
                      {formatCurrency(v.price_nad || v.price || 0)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black">
                          Deal: {v.deal_score || v.dealScore || 9.4}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 text-[10px] font-black">
                          Insp: {v.inspection_score || v.inspectionScore || 95}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleSold(v)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all ${
                          v.status === "sold" || v.sold
                            ? "bg-red-500/15 text-red-400 border-red-500/30"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        }`}
                      >
                        {v.status === "sold" || v.sold ? "SOLD" : "PUBLISHED LIVE"}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleFeatured(v)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            v.featured ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-[#2E3440] text-zinc-400 border-[#4C566A]"
                          }`}
                          title="Toggle Featured Carousel"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <button
                          onClick={() => openEdit(v)}
                          className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors"
                          title="Edit Specs & Telemetry"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── CREATE / EDIT VEHICLE MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-3xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-revio-orange text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                <Gauge className="w-4 h-4" /> Telemetry & Card Score Editor
              </span>
              <h3 className="text-xl font-black text-white">
                {editId ? "Edit Vehicle Telemetry & Specs" : "Create New Vehicle Listing"}
              </h3>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Title & Basic Specs */}
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Listing Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2024 Toyota Hilux 2.8 GD-6 Legend 4x4 Auto"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Make</label>
                  <input
                    type="text"
                    required
                    value={formData.make}
                    onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Year</label>
                  <input
                    type="number"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
              </div>

              {/* Pricing & Mileage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Retail Price (N$)</label>
                  <input
                    type="number"
                    required
                    value={formData.price_nad}
                    onChange={(e) => setFormData({ ...formData, price_nad: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mileage (km)</label>
                  <input
                    type="number"
                    required
                    value={formData.mileage_km}
                    onChange={(e) => setFormData({ ...formData, mileage_km: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Location (City)</label>
                  <input
                    type="text"
                    value={formData.location_city}
                    onChange={(e) => setFormData({ ...formData, location_city: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Dealership Name</label>
                  <input
                    type="text"
                    value={formData.dealership}
                    onChange={(e) => setFormData({ ...formData, dealership: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Seller Type</label>
                  <select
                    value={formData.seller_type}
                    onChange={(e) => setFormData({ ...formData, seller_type: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Certified Dealer">Certified Dealer</option>
                    <option value="Private Seller">Private Seller</option>
                    <option value="Revio Verified">Revio Verified</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Body Type</label>
                  <select
                    value={formData.body_type}
                    onChange={(e) => setFormData({ ...formData, body_type: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="SUV / Crossover">SUV / Crossover</option>
                    <option value="Bakkie / Pickup">Bakkie / Pickup</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Wagon / Estate">Wagon / Estate</option>
                    <option value="Convertible">Convertible</option>
                    <option value="Van / MPV">Van / MPV</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Market Price (NAD)</label>
                  <input
                    type="number"
                    value={formData.market_price_nad}
                    onChange={(e) => setFormData({ ...formData, market_price_nad: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              {/* Card Scores Section */}
              <div className="p-4 rounded-2xl bg-[#2E3440] border border-revio-orange/30 space-y-3">
                <h4 className="text-xs font-black text-revio-orange uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="w-4 h-4" /> Card Display Scores & Ratings
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Deal Score (0 - 10)</label>
                    <input
                      type="number"
                      step="0.1"
                      max={10}
                      min={0}
                      value={formData.deal_score}
                      onChange={(e) => setFormData({ ...formData, deal_score: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-emerald-400 font-mono font-black"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">150-Pt Inspection Score</label>
                    <input
                      type="number"
                      max={100}
                      min={0}
                      value={formData.inspection_score}
                      onChange={(e) => setFormData({ ...formData, inspection_score: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-purple-400 font-mono font-black"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Condition Badge</label>
                    <select
                      value={formData.condition_tier}
                      onChange={(e) => setFormData({ ...formData, condition_tier: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold cursor-pointer"
                    >
                      <option value="Platinum">Platinum Certified (Mint)</option>
                      <option value="Gold">Gold Condition (Excellent)</option>
                      <option value="Silver">Silver Condition (Sound)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Technical Telemetry */}
              <div className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] space-y-3">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-cyan-400" /> Technical Performance Specs
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Horsepower (hp)</label>
                    <input
                      type="number"
                      value={formData.horsepower}
                      onChange={(e) => setFormData({ ...formData, horsepower: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Torque (Nm)</label>
                    <input
                      type="number"
                      value={formData.torque_nm}
                      onChange={(e) => setFormData({ ...formData, torque_nm: Number(e.target.value) })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Transmission / Gearbox</label>
                    <input
                      type="text"
                      placeholder="e.g. 8-Speed Automatic"
                      value={formData.transmission}
                      onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Fuel Type</label>
                    <select
                      value={formData.fuel_type}
                      onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                    >
                      <option value="Diesel">Diesel</option>
                      <option value="Petrol">Petrol</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Drivetrain</label>
                    <input
                      type="text"
                      placeholder="e.g. 4x4 / AWD"
                      value={formData.drivetrain}
                      onChange={(e) => setFormData({ ...formData, drivetrain: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Engine Specs</label>
                    <input
                      type="text"
                      placeholder="e.g. 2.8L GD-6 Turbo Diesel"
                      value={formData.engine}
                      onChange={(e) => setFormData({ ...formData, engine: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Fuel Consumption</label>
                    <input
                      type="text"
                      placeholder="e.g. 7.6 L/100km"
                      value={formData.fuel_consumption}
                      onChange={(e) => setFormData({ ...formData, fuel_consumption: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Photo Uploader */}
              <ImageUploader
                images={Array.isArray(formData.images) && formData.images.length > 0 ? formData.images : formData.hero_image ? [formData.hero_image] : []}
                onChange={(urls) => {
                  const firstUrl = urls[0] || formData.hero_image;
                  setFormData({
                    ...formData,
                    hero_image: firstUrl,
                    images: urls,
                  });
                }}
              />

              {/* Media & Video Review Link */}
              <div className="p-4 rounded-2xl bg-[#2E3440] border border-red-500/30 space-y-3">
                <h4 className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4" /> L.S Performance Video Review Integration
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Hero Image URL</label>
                    <input
                      type="text"
                      required
                      value={formData.hero_image}
                      onChange={(e) => setFormData({ ...formData, hero_image: e.target.value })}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">YouTube Link or Video ID</label>
                    <input
                      type="text"
                      placeholder="e.g. https://www.youtube.com/watch?v=HWoyFd2jaZw"
                      value={formData.youtube_video_id}
                      onChange={(e) => {
                        const input = e.target.value;
                        const match = input.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
                        const videoId = match && match[2].length === 11 ? match[2] : input.trim();
                        const ytThumb = videoId.length === 11 ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "";
                        setFormData({
                          ...formData,
                          youtube_video_id: videoId,
                          hero_image: (!formData.hero_image || formData.hero_image.includes("unsplash")) && ytThumb ? ytThumb : formData.hero_image,
                        });
                      }}
                      className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Vehicle Description & Video Review Summary</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter detailed vehicle description, video review notes, and feature highlights..."
                    className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#4C566A]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#2E3440] text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange flex items-center gap-2"
                >
                  {saving ? "Saving..." : editId ? "Save Specs & Telemetry" : "Publish Live to Marketplace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
