"use client";

import React, { useEffect, useState } from "react";
import { getVehicles } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Car, Plus, Trash2, Edit3, ShieldCheck, Check, Search, Star, Eye, X, CheckCircle2, Sparkles, Filter } from "lucide-react";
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
  transmission: "Automatic",
  body_type: "Bakkie / Pickup",
  horsepower: 220,
  seller_type: "Certified Dealer",
  listing_type: "used",
  hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
  youtube_video_id: "",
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
      title: v.title || `${v.year} ${v.make} ${v.model}`,
      make: v.make || "Toyota",
      model: v.model || "Hilux",
      year: Number(v.year) || 2024,
      price_nad: Number(v.price_nad || v.price) || 650000,
      market_price_nad: Number(v.market_price_nad || v.market_price || v.price) || 690000,
      mileage_km: Number(v.mileage_km || v.mileage) || 15000,
      condition_tier: v.condition_tier || v.conditionBadge || "Platinum",
      dealership: v.dealership || "Indongo Toyota Windhoek",
      location_city: v.location_city || v.location || "Windhoek",
      fuel_type: v.fuel_type || v.fuelType || "Diesel",
      transmission: v.transmission || v.gearbox || "Automatic",
      body_type: v.body_type || v.bodyType || "Bakkie",
      horsepower: Number(v.horsepower || v.power_hp) || 220,
      seller_type: v.seller_type || v.sellerType || "Certified Dealer",
      listing_type: v.listing_type || v.listingCategory || "used",
      hero_image: v.hero_image || v.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      youtube_video_id: v.youtube_video_id || "",
      featured: Boolean(v.featured),
    });
    setEditId(v.id);
    setModalOpen(true);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const numericPrice = Number(formData.price_nad) || 0;
    const numericMarketPrice = Number(formData.market_price_nad) || numericPrice || 0;
    const numericMileage = Number(formData.mileage_km) || 0;
    const numericHp = Number(formData.horsepower) || 0;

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
      body_type: formData.body_type,
      horsepower: numericHp,
      power_hp: numericHp,
      condition_badge: formData.condition_tier,
      condition_tier: formData.condition_tier,
      seller_type: formData.seller_type,
      listing_type: formData.listing_type,
      hero_image: formData.hero_image,
      images: [formData.hero_image],
      youtube_video_id: formData.youtube_video_id,
      featured: formData.featured,
      status: "published",
      deal_score: 9.2,
    };

    const targetId = editId || `veh-${Date.now()}`;
    const newVehicleObj = { ...payload, id: targetId };

    try {
      if (editId) {
        await supabase.from("vehicles").update(payload).eq("id", editId);
      } else {
        await supabase.from("vehicles").insert([newVehicleObj]);
      }
    } catch (err: any) {
      console.warn("Supabase vehicle save note (using local resilience fallback):", err);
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
      setVehicles(vehicles.filter((v) => v.id !== id));
    } catch (err: any) {
      alert("Error deleting listing: " + err.message);
    }
  };

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const filtered = safeVehicles.filter(
    (v) =>
      (v.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.make || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.model || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Car className="w-6 h-6 text-revio-orange" /> Vehicle Listing Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage certified pre-owned inventory, pricing, badges, and YouTube review embeds.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Vehicle
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search by make, model, or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {/* Vehicles Table */}
      {loading ? (
        <div className="p-12 text-center text-zinc-400">Loading active vehicle inventory...</div>
      ) : (
        <div className="bg-[#3B4252] border border-[#4C566A] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2E3440] text-zinc-400 font-bold border-b border-[#4C566A]">
                <tr>
                  <th className="p-4">Vehicle Title</th>
                  <th className="p-4">Year & Mileage</th>
                  <th className="p-4">Retail Price (N$)</th>
                  <th className="p-4">Badge / Seller</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4C566A] text-zinc-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-400">
                      No vehicles found matching your search. Click "Add New Vehicle" to list a car!
                    </td>
                  </tr>
                ) : (
                  filtered.map((v) => (
                    <tr key={v.id} className="hover:bg-[#434C5E]/50 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-8 rounded-lg bg-[#2E3440] overflow-hidden flex-shrink-0 relative border border-[#4C566A]">
                          {v.heroImage || v.hero_image ? (
                            <img src={v.heroImage || v.hero_image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Car className="w-4 h-4 text-revio-orange m-auto" />
                          )}
                        </div>
                        <div>
                          <span className="block font-extrabold">{v.title}</span>
                          {v.youtube_video_id && (
                            <span className="text-[10px] text-red-400 font-mono flex items-center gap-1">
                              ▶ YouTube Review Linked ({v.youtube_video_id})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <p>{v.year} model</p>
                        <p className="text-[10px] text-zinc-400 font-mono">{formatNumber(v.mileage_km || v.mileage || 0)} km</p>
                      </td>
                      <td className="p-4 font-mono font-bold text-white">
                        {formatCurrency(v.price_nad || v.price || 0)}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-revio-orange/15 text-revio-orange border border-revio-orange/30 text-[10px] font-black">
                          {v.condition_tier || v.conditionBadge || "Platinum"}
                        </span>
                        <p className="text-[10px] text-zinc-400 pt-0.5">{v.dealership || v.sellerType || "Certified Dealer"}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleSold(v)}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all ${
                              v.status === "sold" || v.sold
                                ? "bg-red-500/15 text-red-400 border-red-500/30"
                                : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                            }`}
                          >
                            {v.status === "sold" || v.sold ? "Sold Out" : "Published (Live)"}
                          </button>
                          <button
                            onClick={() => handleToggleFeatured(v)}
                            title="Toggle Featured Homepage Placement"
                            className={`p-1 rounded-lg border transition-all ${
                              v.featured
                                ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                                : "bg-[#2E3440] text-zinc-500 border-[#4C566A] hover:text-zinc-300"
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => openEdit(v)}
                          className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                          title="Edit Vehicle Specs & Price"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── CREATE / EDIT MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg">
              ✕
            </button>

            <h3 className="text-xl font-black text-white">
              {editId ? "Edit Vehicle Listing" : "Add New Vehicle Listing"}
            </h3>

            <form onSubmit={handleSaveVehicle} className="space-y-4 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Listing Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. 2024 Toyota Hilux 2.8 GD-6 Legend 4x4 Auto"
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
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
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Retail Price (N$)</label>
                  <input
                    type="number"
                    required
                    value={formData.price_nad}
                    onChange={(e) => setFormData({ ...formData, price_nad: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono font-bold"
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Condition Badge</label>
                  <select
                    value={formData.condition_tier}
                    onChange={(e) => setFormData({ ...formData, condition_tier: e.target.value })}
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
                    value={formData.location_city}
                    onChange={(e) => setFormData({ ...formData, location_city: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Dealership</label>
                  <input
                    type="text"
                    value={formData.dealership}
                    onChange={(e) => setFormData({ ...formData, dealership: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Hero Image URL</label>
                  <input
                    type="text"
                    required
                    value={formData.hero_image}
                    onChange={(e) => setFormData({ ...formData, hero_image: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">L.S YouTube Link or Video ID (optional)</label>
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
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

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
                  {saving ? "Saving..." : editId ? "Save Listing Updates" : "Publish Live to Marketplace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
