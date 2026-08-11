"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, Plus, Pencil, CheckCircle2, X, AlertTriangle } from "lucide-react";

const EMPTY = { vehicle_id: "", inspector_name: "Revio Inspector", overall_score: "", exterior_score: "", interior_score: "", mechanical_score: "", paint_thickness_avg: "", diagnostic_codes: "", notes: "", status: "pending" };
const STATUS_OPTIONS = ["pending", "in_progress", "completed", "failed"];

export default function AdminInspectionsPage() {
    const [inspections, setInspections] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState<any>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        const [i, v] = await Promise.all([
            supabase.from("inspections").select("*").order("created_at", { ascending: false }),
            supabase.from("vehicles").select("id, title"),
        ]);
        if (i.data) setInspections(i.data);
        if (v.data) setVehicles(v.data);
        setLoading(false);
    };
    useEffect(() => { load(); }, []);

    const openNew = () => { setForm(EMPTY); setEditId(null); setShowForm(true); };
    const openEdit = (r: any) => { setForm({ ...r, overall_score: String(r.overall_score || ""), exterior_score: String(r.exterior_score || ""), interior_score: String(r.interior_score || ""), mechanical_score: String(r.mechanical_score || ""), paint_thickness_avg: String(r.paint_thickness_avg || "") }); setEditId(r.id); setShowForm(true); };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        const payload = { ...form, overall_score: Number(form.overall_score) || null, exterior_score: Number(form.exterior_score) || null, interior_score: Number(form.interior_score) || null, mechanical_score: Number(form.mechanical_score) || null, paint_thickness_avg: Number(form.paint_thickness_avg) || null };
        const { error } = editId
            ? await supabase.from("inspections").update(payload).eq("id", editId)
            : await supabase.from("inspections").insert([payload]);
        if (!error) { setSuccess(editId ? "Inspection updated!" : "Inspection created!"); setShowForm(false); load(); }
        setTimeout(() => setSuccess(null), 3000); setSaving(false);
    };

    const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

    const statusColor = (s: string) =>
        s === "completed" ? "bg-emerald-950 text-emerald-400" :
            s === "failed" ? "bg-red-950 text-red-400" :
                s === "in_progress" ? "bg-blue-950 text-blue-400" :
                    "bg-yellow-950 text-yellow-400";

    const safeInspections = Array.isArray(inspections) ? inspections : [];

    const getVehicleTitle = (vid: string) => vehicles.find(v => v.id === vid)?.title || vid;

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-orange-400" /> Multi-Point Inspections</h1>
                    <p className="text-zinc-400 text-sm">{safeInspections.length} reports</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Create Report
                </button>
            </div>

            <div className="space-y-3">
                {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                    safeInspections.length === 0 ? <div className="py-12 text-center text-zinc-500">No inspection reports yet.</div> :
                        safeInspections.map((insp) => (
                            <div key={insp.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColor(insp.status || "pending")}`}>{(insp.status || "pending").replace("_", " ")}</span>
                                        {insp.overall_score && (
                                            <span className="text-xs font-bold text-white bg-emerald-600/20 px-2 py-0.5 rounded-full">{insp.overall_score}/100</span>
                                        )}
                                    </div>
                                    <p className="font-bold text-white text-sm">{getVehicleTitle(insp.vehicle_id)}</p>
                                    <p className="text-xs text-zinc-500">Inspector: {insp.inspector_name} · {new Date(insp.created_at).toLocaleDateString()}</p>
                                    {insp.diagnostic_codes && (
                                        <div className="flex items-center gap-1 mt-2">
                                            <AlertTriangle className="w-3 h-3 text-yellow-500" />
                                            <span className="text-xs text-yellow-400">{insp.diagnostic_codes}</span>
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => openEdit(insp)} className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg"><Pencil className="w-4 h-4" /></button>
                            </div>
                        ))}
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
                    <div className="relative w-full max-w-2xl bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6 my-8">
                        <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-xl font-black text-white mb-6">{editId ? "Edit Inspection" : "New Inspection Report"}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Vehicle</label>
                                    <select required value={form.vehicle_id} onChange={e => f("vehicle_id")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm">
                                        <option value="">Select Vehicle</option>
                                        {vehicles.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Inspector Name</label>
                                    <input value={form.inspector_name} onChange={e => f("inspector_name")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Status</label>
                                    <select value={form.status} onChange={e => f("status")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm capitalize">
                                        {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                                    </select>
                                </div>
                                {[["overall_score", "Overall Score (0-100)"], ["exterior_score", "Exterior Score"], ["interior_score", "Interior Score"], ["mechanical_score", "Mechanical Score"], ["paint_thickness_avg", "Avg Paint Thickness (μm)"]].map(([k, label]) => (
                                    <div key={k}>
                                        <label className="text-xs font-bold text-zinc-400 block mb-1">{label}</label>
                                        <input type="number" value={form[k] || ""} onChange={e => f(k)(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                    </div>
                                ))}
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Diagnostic Codes / Warnings</label>
                                <input value={form.diagnostic_codes || ""} onChange={e => f("diagnostic_codes")(e.target.value)} placeholder="e.g. P0420, P0171" className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Inspector Notes</label>
                                <textarea rows={3} value={form.notes || ""} onChange={e => f("notes")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm resize-none" />
                            </div>
                            <button type="submit" disabled={saving} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                                {saving ? "Saving..." : editId ? "Update Inspection" : "Create Inspection Report"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
