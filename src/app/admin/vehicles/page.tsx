"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, Star, Eye, X, CheckCircle2 } from "lucide-react";

const EMPTY_VEHICLE = { title: "", price: "", market_price: "", make: "", model: "", year: new Date().getFullYear(), mileage: "", location: "Windhoek", dealership: "", fuel_type: "Petrol", transmission: "Automatic", body_type: "SUV", horsepower: "", color: "", vin: "", condition_badge: "Gold", seller_type: "Certified Dealer", listing_type: "used", featured: false, hero_image: "" };

export default function AdminVehiclesPage() {
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState<any>(EMPTY_VEHICLE);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
        if (data) setVehicles(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const openNew = () => { setForm(EMPTY_VEHICLE); setEditId(null); setShowForm(true); };
    const openEdit = (v: any) => {
        setForm({ ...v, price: String(v.price || ""), market_price: String(v.market_price || ""), mileage: String(v.mileage || ""), horsepower: String(v.horsepower || "") });
        setEditId(v.id); setShowForm(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        const payload = { ...form, price: Number(form.price) || 0, market_price: Number(form.market_price) || Number(form.price) || 0, mileage: Number(form.mileage) || 0, horsepower: Number(form.horsepower) || 0 };
        const { error } = editId
            ? await supabase.from("vehicles").update(payload).eq("id", editId)
            : await supabase.from("vehicles").insert([{ ...payload, id: `veh-${Date.now()}` }]);
        if (!error) { setSuccess(editId ? "Vehicle updated!" : "Vehicle added!"); setShowForm(false); load(); }
        setTimeout(() => setSuccess(null), 3000);
        setSaving(false);
    };

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
        await supabase.from("vehicles").delete().eq("id", id);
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

    const filtered = vehicles.filter(v => !search || v.title?.toLowerCase().includes(search.toLowerCase()) || v.make?.toLowerCase().includes(search.toLowerCase()));

    const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2 animate-fade-up"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white">Vehicle Inventory</h1>
                    <p className="text-zinc-400 text-sm">{vehicles.length} vehicles total</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Add Vehicle
                </button>
            </div>

            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or make..."
                className="w-full max-w-sm bg-[#0D1425] border border-[#1E2D45] rounded-xl px-4 py-2.5 text-white text-sm" />

            {/* Table */}
            <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#1E2D45] text-zinc-500 text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3">Vehicle</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Badge</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E2D45]">
                            {loading ? (
                                <tr><td colSpan={5} className="text-center py-12 text-zinc-500">Loading vehicles...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-12 text-zinc-500">No vehicles. Add your first listing above.</td></tr>
                            ) : filtered.map((v) => (
                                <tr key={v.id} className="hover:bg-white/3 transition-colors">
                                    <td className="px-4 py-3">
                                        <p className="font-bold text-white text-sm">{v.title}</p>
                                        <p className="text-xs text-zinc-500">{v.make} · {v.year} · {v.location}</p>
                                    </td>
                                    <td className="px-4 py-3 text-orange-400 font-bold">N$ {Number(v.price || 0).toLocaleString()}</td>
                                    <td className="px-4 py-3">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${v.condition_badge === "Platinum" ? "bg-cyan-950 text-cyan-400" : v.condition_badge === "Gold" ? "bg-yellow-950 text-yellow-400" : "bg-zinc-800 text-zinc-400"}`}>
                                            {v.condition_badge || "—"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col gap-1">
                                            {v.featured && <span className="text-[10px] bg-orange-950 text-orange-400 px-2 py-0.5 rounded-full font-bold w-fit">Featured</span>}
                                            {v.sold && <span className="text-[10px] bg-red-950 text-red-400 px-2 py-0.5 rounded-full font-bold w-fit">Sold</span>}
                                            {!v.featured && !v.sold && <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full font-bold w-fit">Active</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => openEdit(v)} title="Edit" className="p-2 hover:bg-blue-500/15 text-blue-400 rounded-lg transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                                            <button onClick={() => handleFeature(v.id, v.featured)} title={v.featured ? "Unfeature" : "Feature"} className={`p-2 rounded-lg transition-all ${v.featured ? "bg-orange-500/15 text-orange-400" : "hover:bg-orange-500/10 text-zinc-500 hover:text-orange-400"}`}><Star className="w-3.5 h-3.5" /></button>
                                            {!v.sold && <button onClick={() => handleMarkSold(v.id)} title="Mark Sold" className="p-2 hover:bg-emerald-500/10 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"><CheckCircle2 className="w-3.5 h-3.5" /></button>}
                                            <button onClick={() => handleDelete(v.id, v.title)} title="Delete" className="p-2 hover:bg-red-500/15 text-red-500 rounded-lg transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
                    <div className="relative w-full max-w-2xl bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6 my-8">
                        <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-xl font-black text-white mb-6">{editId ? "Edit Vehicle" : "Add New Vehicle"}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {([["title", "Vehicle Title", "text", true], ["make", "Make", "text", true], ["model", "Model", "text", true], ["year", "Year", "number", true], ["price", "Price (N$)", "number", true], ["market_price", "Market Value (N$)", "number", false], ["mileage", "Mileage (km)", "number", false], ["horsepower", "Horsepower", "number", false], ["color", "Colour", "text", false], ["vin", "VIN", "text", false], ["dealership", "Dealership", "text", false], ["location", "Location", "text", false], ["hero_image", "Hero Image URL", "text", false]] as Array<[string, string, string, boolean]>).map(([key, label, type, required]) => (
                                    <div key={key}>
                                        <label className="text-xs font-bold text-zinc-400 block mb-1">{label}{required ? " *" : ""}</label>
                                        <input type={type} required={required} value={form[key] || ""} onChange={e => f(key)(e.target.value)}
                                            className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm" />
                                    </div>
                                ))}
                                {[["condition_badge", "Condition Badge", ["Platinum", "Gold", "Silver", "Bronze", "Red Flag"]], ["fuel_type", "Fuel Type", ["Petrol", "Diesel", "Hybrid", "Electric"]], ["transmission", "Transmission", ["Automatic", "Manual", "CVT", "DCT"]], ["body_type", "Body Type", ["SUV", "Sedan", "Hatchback", "Bakkie", "Coupe", "MPV", "Convertible"]], ["seller_type", "Seller Type", ["Certified Dealer", "Private"]], ["listing_type", "Listing Type", ["used", "new"]]].map(([key, label, options]) => (
                                    <div key={key as string}>
                                        <label className="text-xs font-bold text-zinc-400 block mb-1">{label as string}</label>
                                        <select value={form[key as string] || ""} onChange={e => f(key as string)(e.target.value)}
                                            className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm">
                                            {(options as string[]).map(o => <option key={o}>{o}</option>)}
                                        </select>
                                    </div>
                                ))}
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={form.featured || false} onChange={e => setForm((p: any) => ({ ...p, featured: e.target.checked }))} className="w-4 h-4 accent-orange-500" />
                                <span className="text-sm text-zinc-300 font-medium">Feature this vehicle on homepage</span>
                            </label>
                            <button type="submit" disabled={saving}
                                className="w-full py-3 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                                {saving ? "Saving..." : editId ? "Update Vehicle" : "Add Vehicle"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
