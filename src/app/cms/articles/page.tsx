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
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) console.error(error);
      setArticles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const generatedSlug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const payload = {
      ...form,
      slug: generatedSlug,
    };

    try {
      if (editId) {
        const { error } = await supabase.from("blog_posts").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("blog_posts").insert([{ ...payload, id: `art-${Date.now()}` }]);
        if (error) throw error;
      }
      setModalOpen(false);
      loadArticles();
    } catch (err: any) {
      alert("Error saving article: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
      setArticles(articles.filter((a) => a.id !== id));
    } catch (err: any) {
      alert("Error deleting article: " + err.message);
    }
  };

  const filtered = articles.filter(
    (a) =>
      (a.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.excerpt || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-revio-orange" /> Articles & Advice Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage Namibian automotive news, buying advice, and platform editorial articles.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Article
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search articles by title or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400">Loading articles...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No articles published yet. Click "Create New Article" to publish your first piece!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((article) => (
            <div key={article.id} className="bg-[#2E3440] border border-[#4C566A] rounded-2xl p-5 space-y-3 flex flex-col justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase">
                    Published
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">/advice/{article.slug}</span>
                </div>
                <h3 className="text-base font-bold text-white line-clamp-1">{article.title}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2">{article.excerpt || article.content}</p>
              </div>

              <div className="pt-3 border-t border-[#4C566A] flex items-center justify-end gap-2">
                <button
                  onClick={() => handleDelete(article.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 relative space-y-4 text-left">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-black text-white">Create New Article</h3>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Title</label>
                <input required type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Excerpt / Summary</label>
                <input required type="text" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Content Body</label>
                <textarea rows={5} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Cover Image URL</label>
                <input required type="text" value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono" />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-[#2E3440] text-zinc-300 font-bold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange">
                  {saving ? "Saving..." : "Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
