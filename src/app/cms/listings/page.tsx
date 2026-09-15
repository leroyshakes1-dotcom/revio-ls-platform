"use client";

import React, { useEffect, useState } from "react";
import { cmsVehicles } from "@/lib/cms-client";
import { Car, Plus, Trash2, Edit3, ShieldCheck, Check, Search, Star, Eye, X, CheckCircle2, Sparkles, Filter, Gauge, Flame } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";
import CategorizedPhotoChecklist from "@/components/cms/CategorizedPhotoChecklist";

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
  const [isPhotosComplete, setIsPhotosComplete] = useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    setLoading(true);
    const result = await cmsVehicles.list();
    setVehicles(Array.isArray(result.data) ? result.data : []);
    if (result.error) console.error("Error loading vehicles:", result.error);
    setLoading(false);
  }

  const openNew = () => {
    setFormData(EMPTY_FORM);
    setEditId(null);
    setIsPhotosComplete(false);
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
    setIsPhotosComplete(Array.isArray(v.images) && v.images.length >= 8);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    if (!isPhotosComplete && (!Array.isArray(formData.images) || formData.images.length < 8)) {
      alert("Publication Blocked: All 8 mandatory vehicle photo angles (Front, Rear, Left, Right, Interior Dash, Interior Rear, Engine Bay, Odometer) must be provided before publishing to the live marketplace.");
      setSaving(false);
      return;
    }

    const payload = {
      title: formData.title || `${formData.year} ${formData.make} ${formData.model}`,
      make: formData.make,
      model: formData.model,
      year: Number(formData.year) || 2024,
      price_nad: Number(formData.price_nad) || 0,
      market_price_nad: Number(formData.market_price_nad) || 0,
      mileage_km: Number(formData.mileage_km) || 0,
      location_city: formData.location_city,
      dealership: formData.dealership,
      fuel_type: formData.fuel_type,
      transmission: formData.transmission,
      drivetrain: formData.drivetrain,
      body_type: formData.body_type,
      horsepower: Number(formData.horsepower) || 200,
      torque_nm: Number(formData.torque_nm) || 400,
      engine: formData.engine || "2.0L Turbo",
      fuel_consumption: formData.fuel_consumption || "7.8 L/100km",
      condition_tier: formData.condition_tier,
      seller_type: formData.seller_type,
      hero_image: formData.hero_image,
      images: Array.isArray(formData.images) && formData.images.length > 0 ? formData.images : formData.hero_image ? [formData.hero_image] : [],
      deal_score: Number(formData.deal_score) || 9.4,
      inspection_score: Number(formData.inspection_score) || 95,
      description: formData.description,
      featured: formData.featured,
      status: "published",
    };

    const result = editId
      ? await cmsVehicles.update(editId, payload)
      : await cmsVehicles.create({ ...payload, id: `veh-${Date.now()}` });

    if (result.error) {
      alert("Error saving vehicle listing: " + result.error);
      setSaving(false);
      return;
    }

    alert(editId ? "Vehicle listing updated successfully!" : "New vehicle listing created & published live!");
    setModalOpen(false);
    loadVehicles();
    setSaving(false);
  };

  const handleToggleFeatured = async (v: any) => {
    const updated = !v.featured;
    const result = await cmsVehicles.toggleFeatured(v.id, updated);
    if (result.error) {
      alert("Error updating featured status: " + result.error);
      return;
    }
    setVehicles(vehicles.map((item) => (item.id === v.id ? { ...item, featured: updated } : item)));
  };

  const handleToggleSold = async (v: any) => {
    const isSold = v.status === "sold" || v.sold;
    const newSold = !isSold;
    const result = await cmsVehicles.toggleSold(v.id, newSold);
    if (result.error) {
      alert("Error updating sold status: " + result.error);
      return;
    }
    setVehicles(vehicles.map((item) =>
      item.id === v.id ? { ...item, status: newSold ? "sold" : "published", sold: newSold } : item
    ));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this listing?")) return;
    const result = await cmsVehicles.delete(id);
    if (result.error) {
      alert("Error deleting listing: " + result.error);
      return;
    }
    setVehicles(vehicles.filter((v) => v.id !== id));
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
    <div className="space-y-6 text-left font-sans text-zinc-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3748] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
            <Car className="w-6 h-6 text-revio-orange" /> Vehicle Inventory & Telemetry Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Staff-only vehicle publisher. Every listing links to verified L.S Performance video tests and 150-pt inspections.</p>
        </div>
        <button
          onClick={openNew}
          className="px-5 py-2.5 btn-revio text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add L.S Verified Vehicle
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
          className="w-full pl-10 pr-4 py-2.5 bg-[#1E2530] border border-[#2D3748] rounded-xl text-base sm:text-xs text-white focus:outline-none focus:border-revio-orange font-medium"
        />
      </div>

      {/* Listings Container */}
      <div className="bg-[#1E2530] rounded-3xl border border-[#2D3748] overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-12 text-center text-zinc-400 font-bold">Loading inventory listings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-zinc-400">No vehicle listings found. Click "Add L.S Verified Vehicle" to publish a car!</div>
        ) : (
          <>
            {/* ── MOBILE CARD VIEW (< md) ── */}
            <div className="block md:hidden divide-y divide-[#2D3748]">
              {filtered.map((v) => (
                <div key={v.id} className="p-4 space-y-3 hover:bg-[#252D3B] transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-14 rounded-xl bg-[#12161F] overflow-hidden flex-shrink-0 relative border border-[#3A4556]">
                      {v.youtube_video_id ? (
                        <img src={`https://img.youtube.com/vi/${v.youtube_video_id}/maxresdefault.jpg`} alt="" className="w-full h-full object-cover" />
                      ) : v.heroImage || v.hero_image ? (
                        <img src={v.heroImage || v.hero_image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Car className="w-5 h-5 text-revio-orange m-auto" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-white text-sm truncate">{v.title}</span>
                        <button
                          onClick={() => handleToggleFeatured(v)}
                          className={`p-1 rounded-lg border transition-colors flex-shrink-0 ${
                            v.featured ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-[#12161F] text-zinc-500 border-[#2D3748]"
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 pt-0.5 font-medium">
                        <span>{v.year}</span>
                        <span>·</span>
                        <span className="font-mono">{formatNumber(v.mileage_km || v.mileage || 0)} km</span>
                        <span>·</span>
                        <span>{v.transmission || v.gearbox || "Auto"}</span>
                      </div>
                      <div className="text-base font-black text-emerald-400 font-mono pt-1">
                        {formatCurrency(v.price_nad || v.price || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black">
                        Deal: {v.deal_score || v.dealScore || 9.4}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30 text-[10px] font-black">
                        Insp: {v.inspection_score || v.inspectionScore || 95}
                      </span>
                      {v.youtube_video_id && (
                        <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30 text-[10px] font-bold">
                          ▶ Video
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleToggleSold(v)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                        v.status === "sold" || v.sold
                          ? "bg-red-500/15 text-red-400 border-red-500/30"
                          : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      }`}
                    >
                      {v.status === "sold" || v.sold ? "SOLD" : "LIVE"}
                    </button>
                  </div>

                  <div className="pt-2 border-t border-[#2D3748] flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(v)}
                      className="flex-1 py-2 px-3 rounded-xl bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Vehicle
                    </button>
                    <button
                      onClick={() => handleDelete(v.id)}
                      className="py-2 px-3 rounded-xl bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ── DESKTOP TABLE VIEW (>= md) ── */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#12161F] text-zinc-400 uppercase text-[10px] font-black font-heading tracking-wider border-b border-[#2D3748]">
                  <tr>
                    <th className="p-4">Vehicle Specs</th>
                    <th className="p-4">Year & Mileage</th>
                    <th className="p-4">Retail Price (N$)</th>
                    <th className="p-4">Deal / Insp. Score</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D3748] text-zinc-300">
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
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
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
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              v.featured ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-[#2E3440] text-zinc-400 border-[#4C566A]"
                            }`}
                            title="Toggle Featured Carousel"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            onClick={() => openEdit(v)}
                            className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors cursor-pointer"
                            title="Edit Specs & Telemetry"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(v.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors cursor-pointer"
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
          </>
        )}
      </div>

      {/* ── CREATE / EDIT VEHICLE MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-3xl bg-[#1E2530] border border-[#2D3748] rounded-3xl p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto text-left shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-revio-orange text-[10px] font-black uppercase tracking-wider font-heading flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-ls-red" /> L.S Performance & Revio Certified Publisher
              </span>
              <h3 className="text-2xl font-black text-white font-heading uppercase">
                {editId ? "Edit Vehicle Telemetry & Review" : "Publish L.S Verified Vehicle"}
              </h3>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Title & Basic Specs */}
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Vehicle Listing Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026 Mercedes-Benz GLC 200 Avantgarde 4MATIC"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white font-bold text-sm focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Make *</label>
                  <input
                    type="text"
                    required
                    value={formData.make}
                    onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Model *</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Year *</label>
                  <input
                    type="number"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                  />
                </div>
              </div>

              {/* Pricing & Mileage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Retail Price (N$) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price_nad}
                    onChange={(e) => setFormData({ ...formData, price_nad: Number(e.target.value) })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white font-tabular font-bold text-sm focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mileage (km) *</label>
                  <input
                    type="number"
                    required
                    value={formData.mileage_km}
                    onChange={(e) => setFormData({ ...formData, mileage_km: Number(e.target.value) })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white font-tabular focus:outline-none focus:border-revio-orange"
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
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Dealership / Seller Name</label>
                  <input
                    type="text"
                    value={formData.dealership}
                    onChange={(e) => setFormData({ ...formData, dealership: e.target.value })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Seller Type</label>
                  <select
                    value={formData.seller_type}
                    onChange={(e) => setFormData({ ...formData, seller_type: e.target.value })}
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white cursor-pointer focus:outline-none focus:border-revio-orange"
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
                    className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-3 text-white cursor-pointer focus:outline-none focus:border-revio-orange"
                  >
                    <option value="SUV / Crossover">SUV / Crossover</option>
                    <option value="Bakkie / Pickup">Bakkie / Pickup</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Van / MPV">Van / MPV</option>
                  </select>
                </div>
              </div>

              {/* Card Scores Section */}
              <div className="p-4 rounded-2xl bg-[#12161F] border border-revio-orange/30 space-y-3">
                <h4 className="text-xs font-black text-revio-orange uppercase tracking-wider font-heading flex items-center gap-1.5">
                  <Star className="w-4 h-4" /> Card Display Scores & Badges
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
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-emerald-400 font-tabular font-black"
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
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-purple-400 font-tabular font-black"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Condition Badge</label>
                    <select
                      value={formData.condition_tier}
                      onChange={(e) => setFormData({ ...formData, condition_tier: e.target.value })}
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white font-bold cursor-pointer"
                    >
                      <option value="Platinum">Platinum Certified (Mint)</option>
                      <option value="Gold">Gold Condition (Excellent)</option>
                      <option value="Silver">Silver Condition (Sound)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Technical Telemetry */}
              <div className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] space-y-3">
                <h4 className="text-xs font-black text-white uppercase tracking-wider font-heading flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-cyan-400" /> Technical Performance Specs
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Horsepower (hp)</label>
                    <input
                      type="number"
                      value={formData.horsepower}
                      onChange={(e) => setFormData({ ...formData, horsepower: Number(e.target.value) })}
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white font-bold font-tabular"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Torque (Nm)</label>
                    <input
                      type="number"
                      value={formData.torque_nm}
                      onChange={(e) => setFormData({ ...formData, torque_nm: Number(e.target.value) })}
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white font-bold font-tabular"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Transmission</label>
                    <input
                      type="text"
                      placeholder="e.g. 8-Speed Automatic"
                      value={formData.transmission}
                      onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Fuel Type</label>
                    <select
                      value={formData.fuel_type}
                      onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value })}
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white cursor-pointer"
                    >
                      <option value="Diesel">Diesel</option>
                      <option value="Petrol">Petrol</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Mandatory 8-Angle Photo Inspection Checklist */}
              <CategorizedPhotoChecklist
                initialImages={Array.isArray(formData.images) && formData.images.length > 0 ? formData.images : formData.hero_image ? [formData.hero_image] : []}
                initialHeroImage={formData.hero_image}
                onChange={({ orderedImages, heroImage, isComplete }) => {
                  setIsPhotosComplete(isComplete);
                  setFormData((prev: any) => ({
                    ...prev,
                    hero_image: heroImage,
                    images: orderedImages,
                  }));
                }}
              />

              {/* Media & Video Review Link */}
              <div className="p-4 rounded-2xl bg-[#12161F] border border-ls-red/40 space-y-3">
                <h4 className="text-xs font-black text-ls-red uppercase tracking-wider font-heading flex items-center gap-1.5">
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
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white font-mono"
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
                      className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Description & L.S Review Telemetry</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter detailed road test notes, telemetry findings, and features..."
                    className="w-full bg-[#1E2530] border border-[#2D3748] rounded-xl p-2.5 text-white resize-none"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 border-t border-[#2D3748]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#12161F] text-zinc-300 hover:text-white font-bold text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-6 py-2.5 btn-revio text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow flex items-center justify-center gap-2 cursor-pointer"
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
