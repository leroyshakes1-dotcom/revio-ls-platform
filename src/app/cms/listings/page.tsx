"use client";

import React, { useEffect, useState } from "react";
import { getVehicles } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Car, Plus, Trash2, Edit3, ShieldCheck, Check, Search } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function CMSListingsPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    make: "Toyota",
    model: "Hilux",
    year: 2024,
    price_nad: 750000,
    mileage_km: 15000,
    condition_tier: "Platinum",
    dealership: "Indongo Toyota Windhoek",
    location_city: "Windhoek",
    hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    description: "Revio certified vehicle listing.",
  });

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    setLoading(true);
    const data = await getVehicles();
    setVehicles(data);
    setLoading(false);
  }

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const newVehicle = {
      id: `veh-${Date.now()}`,
      ...formData,
      price: formData.price_nad,
      price_nad: formData.price_nad,
      mileage: formData.mileage_km,
      mileage_km: formData.mileage_km,
      location: formData.location_city,
      location_city: formData.location_city,
      condition_badge: formData.condition_tier,
      condition_tier: formData.condition_tier,
      status: "published",
      deal_score: 9.5,
    };
    try {
      await supabase.from("vehicles").insert([newVehicle]);
      setVehicles([newVehicle, ...vehicles]);
      setModalOpen(false);
      alert("Vehicle Listing Created & Published Live!");
    } catch (err: any) {
      alert("Error creating vehicle: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete/archive this listing?")) return;
    try {
      await supabase.from("vehicles").delete().eq("id", id);
      setVehicles(vehicles.filter((v) => v.id !== id));
    } catch (err: any) {
      alert("Error deleting listing: " + err.message);
    }
  };

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const filtered = safeVehicles.filter((v) =>
    (v.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (v.make || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white">Vehicle Listings Management</h1>
          <p className="text-xs text-zinc-400">Publish, update, or archive marketplace vehicles</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add New Vehicle
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Filter listings by make or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-revio-orange"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-zinc-400 py-10 text-center">Loading listings...</p>
      ) : (
        <div className="bg-[#3B4252] border border-[#4C566A] rounded-3xl overflow-hidden shadow-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#2E3440] text-zinc-400 border-b border-[#4C566A]">
              <tr>
                <th className="p-4">Vehicle Details</th>
                <th className="p-4">Year / Specs</th>
                <th className="p-4">Price (N$)</th>
                <th className="p-4">Dealership</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4C566A] text-zinc-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-zinc-400">No vehicles found.</td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-[#434C5E]/50">
                    <td className="p-4 font-bold text-white flex items-center gap-3">
                      <Car className="w-4 h-4 text-revio-orange flex-shrink-0" />
                      <span>{v.title}</span>
                    </td>
                    <td className="p-4">{v.year} · {formatNumber(v.mileage_km || v.mileage || 0)} km</td>
                    <td className="p-4 font-mono font-bold text-white">{formatCurrency(v.price_nad || v.price || 0)}</td>
                    <td className="p-4 text-zinc-400">{v.dealership || "Certified Dealer"}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        {v.status || "published"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(v.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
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
      )}

      {/* Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 relative space-y-4 text-left">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-black text-white">Add New Vehicle Listing</h3>
            <form onSubmit={handleCreateVehicle} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Title</label>
                <input required type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Price (N$)</label>
                  <input required type="number" value={formData.price_nad} onChange={(e) => setFormData({ ...formData, price_nad: Number(e.target.value) })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mileage (km)</label>
                  <input required type="number" value={formData.mileage_km} onChange={(e) => setFormData({ ...formData, mileage_km: Number(e.target.value) })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
                </div>
              </div>
              <button type="submit" className="w-full py-3 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange">Publish Vehicle Listing</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
