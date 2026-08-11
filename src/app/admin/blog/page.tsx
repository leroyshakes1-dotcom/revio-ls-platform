"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Pencil, Trash2, BookOpen, CheckCircle2, X, Eye, EyeOff } from "lucide-react";

const EMPTY = { title: "", slug: "", category: "Buying Guides", author: "Revio Editorial", cover_image: "", summary: "", content: "", video_url: "", published: false, featured: false };
const CATEGORIES = ["Buying Guides", "Vehicle Advice", "Maintenance", "Performance", "Industry News", "Ownership & Costs"];

export default function AdminBlogPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState<any>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [catFilter, setCatFilter] = useState("All");

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
        if (data) setPosts(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const openNew = () => { setForm(EMPTY); setEditId(null); setShowForm(true); };
    const openEdit = (p: any) => { setForm(p); setEditId(p.id); setShowForm(true); };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/g, "");
        const payload = { ...form, slug, updated_at: new Date().toISOString() };
        delete payload.id; delete payload.created_at;
        const { error } = editId
            ? await supabase.from("blog_posts").update(payload).eq("id", editId)
            : await supabase.from("blog_posts").insert([payload]);
        if (!error) { setSuccess(editId ? "Article updated!" : "Article published!"); setShowForm(false); load(); }
        setTimeout(() => setSuccess(null), 3000); setSaving(false);
    };

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Delete "${title}"?`)) return;
        await supabase.from("blog_posts").delete().eq("id", id);
        load();
    };

    const togglePublish = async (id: string, current: boolean) => {
        await supabase.from("blog_posts").update({ published: !current }).eq("id", id);
        load();
    };

    const safePosts = Array.isArray(posts) ? posts : [];
    const filtered = safePosts.filter(p => catFilter === "All" || p.category === catFilter);
    const f = (k: string) => (val: string) => setForm((p: any) => ({ ...p, [k]: val }));

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><BookOpen className="w-6 h-6 text-orange-400" /> Blog & Articles</h1>
                    <p className="text-zinc-400 text-sm">{safePosts.length} articles · {safePosts.filter(p => p.published).length} published</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Write Article
                </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
                {["All", ...CATEGORIES].map(c => (
                    <button key={c} onClick={() => setCatFilter(c)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${catFilter === c ? "bg-orange-500 text-white" : "bg-[#0D1425] border border-[#1E2D45] text-zinc-400 hover:text-white"}`}>
                        {c}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                    filtered.length === 0 ? <div className="py-12 text-center text-zinc-500">No articles yet. Write your first article above.</div> :
                        filtered.map((p) => (
                            <div key={p.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 flex items-start gap-4">
                                {p.cover_image && <img src={p.cover_image} alt="" className="w-20 h-14 object-cover rounded-xl flex-shrink-0" />}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className="text-xs font-bold text-orange-400 uppercase">{p.category}</span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.published ? "bg-emerald-950 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>
                                            {p.published ? "Published" : "Draft"}
                                        </span>
                                        {p.featured && <span className="text-[10px] bg-orange-950 text-orange-400 px-2 py-0.5 rounded-full font-bold">Featured</span>}
                                    </div>
                                    <p className="font-bold text-white">{p.title}</p>
                                    <p className="text-xs text-zinc-500 mt-0.5">{p.author} · {p.slug}</p>
                                </div>
                                <div className="flex gap-1 flex-shrink-0">
                                    <button onClick={() => togglePublish(p.id, p.published)} title={p.published ? "Unpublish" : "Publish"} className={`p-2 rounded-lg transition-all ${p.published ? "text-emerald-400 hover:bg-emerald-500/10" : "text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/10"}`}>
                                        {p.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                    </button>
                                    <button onClick={() => openEdit(p)} className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(p.id, p.title)} className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        ))}
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
                    <div className="relative w-full max-w-3xl bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6 my-8">
                        <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
                        <h2 className="text-xl font-black text-white mb-6">{editId ? "Edit Article" : "Write New Article"}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Title *</label>
                                    <input required value={form.title} onChange={e => f("title")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Category</label>
                                    <select value={form.category} onChange={e => f("category")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm">
                                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Author</label>
                                    <input value={form.author} onChange={e => f("author")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">Cover Image URL</label>
                                    <input value={form.cover_image} onChange={e => f("cover_image")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1">YouTube Video URL</label>
                                    <input value={form.video_url} onChange={e => f("video_url")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Summary</label>
                                <textarea rows={2} value={form.summary} onChange={e => f("summary")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm resize-none" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1">Full Content (Markdown supported)</label>
                                <textarea rows={12} value={form.content} onChange={e => f("content")(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm font-mono resize-none" />
                            </div>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.published} onChange={e => setForm((p: any) => ({ ...p, published: e.target.checked }))} className="accent-emerald-500" /><span className="text-sm text-zinc-300">Publish immediately</span></label>
                                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.featured} onChange={e => setForm((p: any) => ({ ...p, featured: e.target.checked }))} className="accent-orange-500" /><span className="text-sm text-zinc-300">Featured article</span></label>
                            </div>
                            <button type="submit" disabled={saving} className="w-full py-3 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                                {saving ? "Saving..." : editId ? "Update Article" : "Publish Article"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
