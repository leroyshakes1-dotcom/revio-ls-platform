"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, Star, Eye, X, CheckCircle2, Search, Filter } from "lucide-react";
import ImageUploader from "@/components/common/ImageUploader";

const EMPTY_VEHICLE = {
  title: "",
  price: "",
  market_price: "",
  make: "",
  model: "",
  year: new Date().getFullYear(),
  mileage: "",
  location: "Windhoek",
  dealership: "Revio Motors Windhoek",
  fuel_type: "Petrol",
  transmission: "Automatic",
  body_type: "SUV",
  horsepower: "",
  color: "Black",
  vin: "",
  condition_badge: "Gold",
  seller_type: "Certified Dealer",
  listing_type: "used",
  featured: false,
  hero_image: "",
  youtube_video_id: "",
};

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY_VEHICLE);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
    if (data) setVehicles(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY_VEHICLE);
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (v: any) => {
    setForm({
      ...v,
      price: String(v.price || ""),
      market_price: String(v.market_price || ""),
      mileage: String(v.mileage || ""),
      horsepower: String(v.horsepower || ""),
    });
    setEditId(v.id);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const numericPrice = Number(form.price) || 0;
    const numericMarketPrice = Number(form.market_price) || numericPrice || 0;
    const numericMileage = Number(form.mileage) || 0;
    const numericHp = Number(form.horsepower) || 0;

    const payload = {
      ...form,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: numericMarketPrice,
      market_price_nad: numericMarketPrice,
      mileage: numericMileage,
      mileage_km: numericMileage,
      horsepower: numericHp,
      power_hp: numericHp,
      condition_badge: form.condition_badge || "Gold",
      condition_tier: form.condition_badge || "Gold",
      location: form.location || "Windhoek",
      location_city: form.location || "Windhoek",
      transmission: form.transmission || "Automatic",
      gearbox: form.transmission || "Automatic",
    };

    const { error } = editId
      ? await supabase.from("vehicles").update(payload).eq("id", editId)
      : await supabase.from("vehicles").insert([{ ...payload, id: `veh-${Date.now()}` }]);

    if (!error) {
      setSuccess(editId ? "Vehicle updated successfully!" : "New vehicle listing added!");
      setShowForm(false);
      load();
    }
    setTimeout(() => setSuccess(null), 3000);
    setSaving(false);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    await supabase.from("vehicles").delete().eq("id", id);
    load();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.length} selected vehicles?`)) return;
    await supabase.from("vehicles").delete().in("id", selectedIds);
    setSelectedIds([]);
    load();
  };

  const handleFeature = async (id: string, current: boolean) => {
    await supabase.from("vehicles").update({ featured: !current }).eq("id", id);
    load();
  };

  const handleMarkSold = async (id: string) => {
    await supabase.from("vehicles").update({ sold: true, status: "sold" }).eq("id", id);
    load();
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((v) => v.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const filtered = safeVehicles.filter(
    (v) =>
      !search ||
      v.title?.toLowerCase().includes(search.toLowerCase()) ||
      v.make?.toLowerCase().includes(search.toLowerCase()) ||
      v.model?.toLowerCase().includes(search.toLowerCase())
  );

  const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

  return (
    <div className="space-y-6">
      {success && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2 animate-fade-up">
          <CheckCircle2 className="w-4 h-4" /> {success}
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Vehicle Inventory Studio</h1>
          <p className="text-zinc-400 text-sm">{vehicles.length} total vehicles listed</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
            >
              <Trash2 className="w-4 h-4" /> Delete Selected ({selectedIds.length})
            </button>
          )}
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-bold rounded-xl text-xs transition-all shadow-glow-orange"
          >
            <Plus className="w-4 h-4" /> Add New Vehicle
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, make, or model..."
          className="w-full bg-[#0D1425] border border-[#1E2D45] rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1E2D45] text-zinc-400 text-[11px] uppercase font-bold bg-[#070C18]">
              <tr>
                <th className="px-4 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleSelectAll}
                    className="w-3.5 h-3.5 accent-orange-500 rounded"
                  />
                </th>
                <th className="px-4 py-3.5">Vehicle</th>
                <th className="px-4 py-3.5">Price (N$)</th>
                <th className="px-4 py-3.5">Condition Badge</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D45]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-500">
                    Loading inventory data...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-500">
                    No matching vehicles found.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-[#111827]/60 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(v.id)}
                        onChange={() => toggleSelect(v.id)}
                        className="w-3.5 h-3.5 accent-orange-500 rounded"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {v.hero_image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={v.hero_image}
                            alt={v.title}
                            className="w-12 h-9 object-cover rounded-lg border border-[#1E2D45]"
                          />
                        ) : (
                          <div className="w-12 h-9 rounded-lg bg-[#111827] border border-[#1E2D45] flex items-center justify-center text-zinc-600 font-bold text-[9px]">
                            NO PHOTO
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-white text-xs">{v.title}</p>
                          <p className="text-[10px] text-zinc-500">
                            {v.make} · {v.year} · {v.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-revio-orange font-bold text-xs">
                      N$ {Number(v.price || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          v.condition_badge === "Platinum"
                            ? "bg-cyan-950 text-cyan-300 border border-cyan-500/30"
                            : v.condition_badge === "Gold"
                            ? "bg-yellow-950 text-yellow-300 border border-yellow-500/30"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {v.condition_badge || "Gold"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {v.featured && (
                          <span className="text-[9px] bg-orange-950 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full font-bold w-fit">
                            Featured
                          </span>
                        )}
                        {v.sold && (
                          <span className="text-[9px] bg-red-950 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-bold w-fit">
                            Sold
                          </span>
                        )}
                        {!v.featured && !v.sold && (
                          <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold w-fit">
                            Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(v)}
                          title="Edit"
                          className="p-1.5 hover:bg-blue-500/15 text-blue-400 rounded-lg transition-all"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleFeature(v.id, v.featured)}
                          title={v.featured ? "Unfeature" : "Feature"}
                          className={`p-1.5 rounded-lg transition-all ${
                            v.featured
                              ? "bg-orange-500/15 text-orange-400"
                              : "hover:bg-orange-500/10 text-zinc-500 hover:text-orange-400"
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        {!v.sold && (
                          <button
                            onClick={() => handleMarkSold(v.id)}
                            title="Mark Sold"
                            className="p-1.5 hover:bg-emerald-500/10 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(v.id, v.title)}
                          title="Delete"
                          className="p-1.5 hover:bg-red-500/15 text-red-500 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl bg-[#0D1425] border border-[#1E2D45] rounded-3xl p-6 my-8 space-y-5 shadow-2xl">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-black text-white">
              {editId ? "Edit Vehicle Listing" : "Add New Vehicle Listing"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Drag and Drop Image Uploader */}
              <ImageUploader
                value={form.hero_image || ""}
                onChange={(url) => setForm((p: any) => ({ ...p, hero_image: url }))}
                label="Vehicle Featured Photo"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["title", "Vehicle Title", "text", true],
                  ["make", "Make", "text", true],
                  ["model", "Model", "text", true],
                  ["year", "Year", "number", true],
                  ["price", "Price (N$)", "number", true],
                  ["market_price", "Market Value (N$)", "number", false],
                  ["mileage", "Mileage (km)", "number", false],
                  ["horsepower", "Horsepower", "number", false],
                  ["color", "Colour", "text", false],
                  ["vin", "VIN Code", "text", false],
                  ["dealership", "Dealership", "text", false],
                  ["location", "Location", "text", false],
                  ["youtube_video_id", "YouTube Review Video ID", "text", false],
                ].map(([key, label, type, required]) => (
                  <div key={key as string}>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">
                      {label as string}
                      {required ? " *" : ""}
                    </label>
                    <input
                      type={type as string}
                      required={required as boolean}
                      value={form[key as string] || ""}
                      onChange={(e) => f(key as string)(e.target.value)}
                      className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                    />
                  </div>
                ))}

                {[
                  ["condition_badge", "Condition Badge", ["Platinum", "Gold", "Silver", "Bronze", "Red Flag"]],
                  ["fuel_type", "Fuel Type", ["Petrol", "Diesel", "Hybrid", "Electric"]],
                  ["transmission", "Transmission", ["Automatic", "Manual", "CVT", "DCT"]],
                  ["body_type", "Body Type", ["SUV", "Sedan", "Hatchback", "Bakkie", "Coupe", "MPV", "Convertible"]],
                  ["seller_type", "Seller Type", ["Certified Dealer", "Private"]],
                  ["listing_type", "Listing Type", ["used", "new"]],
                ].map(([key, label, options]) => (
                  <div key={key as string}>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">{label as string}</label>
                    <select
                      value={form[key as string] || ""}
                      onChange={(e) => f(key as string)(e.target.value)}
                      className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-xs"
                    >
                      {(options as string[]).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-3 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={form.featured || false}
                  onChange={(e) => setForm((p: any) => ({ ...p, featured: e.target.checked }))}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
                <span className="text-xs text-zinc-300 font-bold">Feature this vehicle on marketplace homepage</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-revio-orange hover:bg-orange-500 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl shadow-glow-orange transition-all"
              >
                {saving ? "Saving Listing..." : editId ? "Update Vehicle" : "Add Vehicle Listing"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
