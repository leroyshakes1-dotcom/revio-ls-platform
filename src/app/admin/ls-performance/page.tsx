"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, Eye, X, CheckCircle2, Flame, Video, Image } from "lucide-react";

import YouTubeAutoSync from "@/components/common/YouTubeAutoSync";

const EMPTY_REVIEW = { title: "", subtitle: "", author: "Liam Steenkamp", category: "Performance Reviews", summary: "", video_url: "", cover_image: "", rating: 8.5, make: "", model: "", published: true, trending: false };

export default function AdminLSPerformancePage() {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState<any>(EMPTY_REVIEW);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("reviews").select("*").order("date", { ascending: false });
        if (data) setReviews(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const openNew = () => { setForm(EMPTY_REVIEW); setEditId(null); setShowForm(true); };
    const openEdit = (r: any) => { setForm({ ...r, rating: String(r.rating || "8.5") }); setEditId(r.id); setShowForm(true); };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        const payload = { ...form, rating: Number(form.rating) || 8.5, date: new Date().toISOString().split("T")[0] };
        const { error } = editId
            ? await supabase.from("reviews").update(payload).eq("id", editId)
            : await supabase.from("reviews").insert([{ ...payload, id: `rev-${Date.now()}` }]);
        if (!error) { setSuccess(editId ? "Review updated!" : "Review published!"); setShowForm(false); load(); }
        setTimeout(() => setSuccess(null), 3000);
        setSaving(false);
    };

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Delete "${title}"?`)) return;
        await supabase.from("reviews").delete().eq("id", id);
        load();
    };

    const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

    const safeReviews = Array.isArray(reviews) ? reviews : [];
    
    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><Flame className="w-6 h-6 text-red-500" />L.S Performance Studio</h1>
                    <p className="text-zinc-400 text-sm">{safeReviews.length} reviews & video embeds active</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Publish Video Review
                </button>
            </div>

            {/* YouTube Auto-Sync Banner */}
            <YouTubeAutoSync onSyncComplete={load} />

            <div className="grid grid-cols-1 gap-4">
                {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                    safeReviews.length === 0 ? <div className="py-12 text-center text-zinc-500">No reviews yet. Publish your first review above.</div> :
                        safeReviews.map((r) => (
                            <div key={r.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 flex items-start gap-4">
                                {r.cover_image && <img src={r.cover_image} alt={r.title} className="w-24 h-16 object-cover rounded-xl flex-shrink-0" />}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className="text-xs font-bold text-red-400 uppercase">{r.category}</span>
                                        {r.trending && <span className="text-[10px] bg-orange-950 text-orange-400 px-2 py-0.5 rounded-full font-bold">Trending</span>}
                                        {r.video_url && <span className="text-[10px] bg-red-950 text-red-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Video className="w-3 h-3" />Video</span>}
                                        <span className="text-[10px] text-zinc-500 ml-auto">Rating: {r.rating}/10</span>
                                    </div>
                                    <p className="font-bold text-white">{r.title}</p>
                                    <p className="text-xs text-zinc-500 mt-0.5">{r.make} {r.model} · {r.author}</p>
                                    {r.summary && <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{r.summary}</p>}
                                </div>
                                <div className="flex gap-1 flex-shrink-0">
                                    <button onClick={() => openEdit(r)} className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(r.id, r.title)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
                    <div className="relative w-full max-w-2xl bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6 my-8">
                        <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-xl font-black text-white mb-6 flex items-center gap-2"><Flame className="w-5 h-5 text-red-500" />{editId ? "Edit Review" : "Publish Review"}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {([["title", "Review Title", true], ["subtitle", "Subtitle", false], ["author", "Author", true], ["make", "Vehicle Make", false], ["model", "Vehicle Model", false], ["cover_image", "Cover Image URL", false], ["video_url", "YouTube Video URL", false], ["rating", "Rating (0-10)", false]] as Array<[string, string, boolean]>).map(([key, label, req]) => (
                                    <div key={key}>
                                        <label className="text-xs font-bold text-zinc-400 block mb-1">{label}</label>
                                        <input type={key === "rating" ? "number" : "text"} required={req} value={form[key] || ""} onChange={e => f(key)(e.target.value)} step={key === "rating" ? "0.1" : undefined} min={key === "rating" ? "0" : undefined} max={key === "rating" ? "10" : undefined}
                                            className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm" />
                                    </div>
                                ))}
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Category</label>
                                    <select value={form.category || ""} onChange={e => f("category")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm">
                                        {["New Car Reviews", "Used Car Reviews", "Performance Reviews", "4x4 & Off-road", "Luxury Reviews", "Comparison Reviews", "Electric & Hybrid"].map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Summary</label>
                                <textarea rows={3} value={form.summary || ""} onChange={e => f("summary")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm resize-none" />
                            </div>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.trending || false} onChange={e => setForm((p: any) => ({ ...p, trending: e.target.checked }))} className="accent-orange-500" /><span className="text-sm text-zinc-300">Mark as Trending</span></label>
                                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.published !== false} onChange={e => setForm((p: any) => ({ ...p, published: e.target.checked }))} className="accent-emerald-500" /><span className="text-sm text-zinc-300">Published</span></label>
                            </div>
                            <button type="submit" disabled={saving} className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                                {saving ? "Publishing..." : editId ? "Update Review" : "Publish Review"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
