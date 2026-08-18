"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BookOpen, Plus, Trash2, Edit3, Search, CheckCircle2, Newspaper } from "lucide-react";

export default function CMSArticlesPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    published: true,
  });

  useEffect(() => {
    loadArticles();
  }, []);

  async function loadArticles() {
    setLoading(true);
    let dbArticles: any[] = [];
    try {
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (data && Array.isArray(data)) dbArticles = data;
    } catch {}

    let localArticles: any[] = [];
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_articles");
        if (stored) localArticles = JSON.parse(stored);
      } catch {}
    }

    const merged = [...localArticles, ...dbArticles];
    const unique = merged.filter((a, idx, self) => idx === self.findIndex((t) => (t.slug || t.id) === (a.slug || a.id)));
    setArticles(unique);
    setLoading(false);
  }

  const openNew = () => {
    setForm({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      cover_image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      published: true,
    });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (a: any) => {
    setForm({
      title: a.title || "",
      slug: a.slug || "",
      excerpt: a.excerpt || "",
      content: a.content || "",
      cover_image: a.cover_image || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      published: a.published ?? true,
    });
    setEditId(a.id);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const generatedSlug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const targetId = editId || `art-${Date.now()}`;
    const payload = {
      ...form,
      id: targetId,
      slug: generatedSlug,
    };

    try {
      if (editId) {
        const { error } = await supabase.from("blog_posts").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("blog_posts").insert([payload]);
        if (error) throw error;
      }
    } catch (err: any) {
      console.warn("Supabase blog_posts insert warning:", err);
      alert("Error saving article: " + (err.message || "Unknown error"));
      setSaving(false);
      return;
    }

    const updated = editId
      ? articles.map((a) => (a.id === editId ? { ...a, ...payload } : a))
      : [payload, ...articles];

    setArticles(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("revio_custom_articles", JSON.stringify(updated));
      } catch {}
    }

    setModalOpen(false);
    setSaving(false);
    alert(editId ? "Article updated successfully!" : "New article published!");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
    } catch (err: any) {
      alert("Error deleting article: " + err.message);
      return;
    }

    const updated = articles.filter((a) => a.id !== id);
    setArticles(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("revio_custom_articles", JSON.stringify(updated));
      } catch {}
    }
  };

  const safeArticles = Array.isArray(articles) ? articles : [];
  const filtered = safeArticles.filter(
    (a) =>
      (a.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.excerpt || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-revio-orange" /> Articles & Automotive Advice Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Publish Namibian automotive advice, buying guides, and market intel articles.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Article
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search articles by title or excerpt..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading articles...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No articles found. Click "Create Article" to publish advice articles!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((art) => (
            <div key={art.id || art.slug} className="p-4 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-3 flex flex-col justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-2">
                <div className="aspect-video rounded-xl overflow-hidden bg-[#2E3440] border border-[#4C566A]">
                  <img src={art.cover_image} alt="" className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-white text-sm line-clamp-1">{art.title}</h3>
                <p className="text-xs text-zinc-300 line-clamp-2">{art.excerpt}</p>
              </div>

              <div className="pt-2 border-t border-[#4C566A] flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 font-mono">/{art.slug}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(art)} className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(art.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-4 text-left">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg">✕</button>
            <h3 className="text-xl font-black text-white">{editId ? "Edit Article" : "Create New Article"}</h3>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Article Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Complete Guide to Buying a Pre-Owned Toyota Hilux in Windhoek"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Excerpt Summary</label>
                <input
                  required
                  type="text"
                  placeholder="Brief summary of key takeaways..."
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Cover Image URL</label>
                <input
                  required
                  type="text"
                  value={form.cover_image}
                  onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Full Content Body</label>
                <textarea
                  required
                  rows={5}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-[#4C566A]">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-[#2E3440] text-zinc-300 font-bold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange">
                  {saving ? "Saving..." : editId ? "Save Changes" : "Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
