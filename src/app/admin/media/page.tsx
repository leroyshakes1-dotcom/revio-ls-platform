"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Trash2, CheckCircle2, X, Video, Image as ImageIcon, Instagram, Globe } from "lucide-react";

const TYPE_OPTIONS = ["youtube", "instagram", "tiktok", "facebook", "image", "gallery"];
const EMPTY = { type: "youtube", title: "", url: "", thumbnail: "", vehicle_id: "", category: "", featured: false };

export default function AdminMediaPage() {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<any>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [typeFilter, setTypeFilter] = useState("All");

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("media_items").select("*").order("created_at", { ascending: false });
        if (data) setItems(data);
        setLoading(false);
    };
    useEffect(() => { load(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        const { error } = await supabase.from("media_items").insert([form]);
        if (!error) { setSuccess("Media added!"); setShowForm(false); setForm(EMPTY); load(); }
        setTimeout(() => setSuccess(null), 3000); setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this media item?")) return;
        await supabase.from("media_items").delete().eq("id", id);
        load();
    };

    const safeItems = Array.isArray(items) ? items : [];
    const filtered = safeItems.filter(i => typeFilter === "All" || i.type === typeFilter);
    const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

    const typeIcon = (type: string) => {
        switch (type) {
            case "youtube": return <Video className="w-4 h-4 text-red-500" />;
            case "instagram": return <Instagram className="w-4 h-4 text-pink-500" />;
            case "image": case "gallery": return <ImageIcon className="w-4 h-4 text-blue-400" />;
            default: return <Globe className="w-4 h-4 text-zinc-400" />;
        }
    };

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white">Media Library</h1>
                    <p className="text-zinc-400 text-sm">{safeItems.length} media items</p>
                </div>
                <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Add Media
                </button>
            </div>

            <div className="flex gap-2 overflow-x-auto">
                {["All", ...TYPE_OPTIONS].map(t => (
                    <button key={t} onClick={() => setTypeFilter(t)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap capitalize transition-all ${typeFilter === t ? "bg-orange-500 text-white" : "bg-[#0D1425] border border-[#1E2D45] text-zinc-400"}`}>
                        {t}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? <div className="col-span-3 py-12 text-center text-zinc-500">Loading...</div> :
                    filtered.length === 0 ? <div className="col-span-3 py-12 text-center text-zinc-500">No media items yet.</div> :
                        filtered.map((item) => (
                            <div key={item.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl overflow-hidden group">
                                {item.thumbnail && <img src={item.thumbnail} alt="" className="w-full h-32 object-cover" />}
                                <div className="p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        {typeIcon(item.type)}
                                        <span className="text-xs font-bold text-zinc-400 capitalize">{item.type}</span>
                                        {item.featured && <span className="text-[10px] bg-orange-950 text-orange-400 px-2 py-0.5 rounded-full font-bold ml-auto">Featured</span>}
                                    </div>
                                    <p className="text-sm font-bold text-white line-clamp-1">{item.title || item.url}</p>
                                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline line-clamp-1 block mt-1">{item.url}</a>
                                    <button onClick={() => handleDelete(item.id)} className="mt-3 text-xs text-red-500 hover:text-red-400 flex items-center gap-1">
                                        <Trash2 className="w-3 h-3" /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="relative w-full max-w-lg bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6">
                        <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-xl font-black text-white mb-6">Add Media</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Type</label>
                                <select value={form.type} onChange={e => f("type")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm capitalize">
                                    {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Title</label>
                                <input value={form.title} onChange={e => f("title")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">URL *</label>
                                <input required value={form.url} onChange={e => f("url")(e.target.value)} placeholder="https://..." className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Thumbnail URL</label>
                                <input value={form.thumbnail} onChange={e => f("thumbnail")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Category</label>
                                <input value={form.category} onChange={e => f("category")(e.target.value)} placeholder="e.g. Reviews, Builds, Events" className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.featured} onChange={e => setForm((p: any) => ({ ...p, featured: e.target.checked }))} className="accent-orange-500" />
                                <span className="text-sm text-zinc-300">Featured media</span>
                            </label>
                            <button type="submit" disabled={saving} className="w-full py-3 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                                {saving ? "Adding..." : "Add Media"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
