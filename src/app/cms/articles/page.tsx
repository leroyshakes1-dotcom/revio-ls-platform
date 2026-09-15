"use client";

import React, { useEffect, useState } from "react";
import { cmsArticles } from "@/lib/cms-client";
import { BookOpen, Plus, Trash2, Edit3, Search, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  "Buying Guides",
  "Inspection & Condition",
  "Ownership & Costs",
  "Maintenance",
  "Advisory"
];

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "Buying Guides",
  summary: "",
  content: "",
  tags: "",
  cover_image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  published: true,
  featured: false,
};

export default function CMSArticlesPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadArticles();
  }, []);

  async function loadArticles() {
    setLoading(true);
    const result = await cmsArticles.list();
    setArticles(Array.isArray(result.data) ? result.data : []);
    if (result.error) console.error("Error loading articles:", result.error);
    setLoading(false);
  }

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (a: any) => {
    setForm({
      title: a.title || "",
      slug: a.slug || "",
      category: a.category || "Buying Guides",
      summary: a.summary || a.excerpt || "",
      content: a.content || "",
      tags: Array.isArray(a.tags) ? a.tags.join("\n") : (typeof a.tags === "string" ? a.tags : ""),
      cover_image: a.cover_image || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      published: a.published !== undefined ? a.published : true,
      featured: Boolean(a.featured),
    });
    setEditId(a.id);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const generatedSlug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const tagsArray = form.tags
      ? form.tags.split("\n").map((t: string) => t.trim()).filter(Boolean)
      : ["Automotive", "Namibia"];

    const payload = {
      title: form.title,
      slug: generatedSlug,
      category: form.category,
      summary: form.summary,
      content: form.content,
      tags: tagsArray,
      cover_image: form.cover_image,
      published: form.published,
      featured: form.featured,
    };

    const result = editId
      ? await cmsArticles.update(editId, payload)
      : await cmsArticles.create(payload);

    if (result.error) {
      alert("Error saving article: " + result.error);
      setSaving(false);
      return;
    }

    await loadArticles();
    setModalOpen(false);
    setSaving(false);
    alert(editId ? "Advisory article updated successfully!" : "New advisory article published live to Advice Hub!");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this article?")) return;
    const result = await cmsArticles.delete(id);
    if (result.error) {
      alert("Error deleting article: " + result.error);
      return;
    }
    setArticles(articles.filter((a) => a.id !== id));
  };

  const safeArticles = Array.isArray(articles) ? articles : [];
  const filtered = safeArticles.filter(
    (a) =>
      (a.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.summary || a.excerpt || "").toLowerCase().includes(search.toLowerCase()) ||
      (a.category || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-revio-orange" /> Advisory & Articles Hub Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Publish and manage Namibian automotive advisory guidelines, buying guides, and ownership advice. Synchronized live with the public Advice Hub and homepage Advisory section.
          </p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Advisory / Article
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search articles by title, summary, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-[#2E3440] border border-[#4C566A] rounded-xl text-base sm:text-xs text-white focus:outline-none focus:border-revio-orange font-medium"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading articles from Supabase...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No articles found. Click "Create Advice Article" to publish your first article!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((art) => (
            <div key={art.id || art.slug} className="p-4 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-3 flex flex-col justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-2">
                <div className="aspect-video rounded-xl overflow-hidden bg-[#2E3440] border border-[#4C566A] relative">
                  <img src={art.cover_image} alt="" className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-orange-400 font-bold text-[10px] uppercase border border-orange-500/30">
                    {art.category || "Buying Guide"}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm line-clamp-2">{art.title}</h3>
                <p className="text-xs text-zinc-300 line-clamp-2">{art.summary || art.excerpt}</p>
              </div>

              <div className="pt-2 border-t border-[#4C566A] flex items-center justify-between">
                <Link
                  href={`/advice/${art.slug}`}
                  target="_blank"
                  className="text-[10px] text-zinc-400 hover:text-orange-400 font-mono flex items-center gap-1 transition-colors"
                >
                  /{art.slug} <ExternalLink className="w-2.5 h-2.5" />
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(art)}
                    className="p-2 sm:p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors cursor-pointer"
                    title="Edit article"
                  >
                    <Edit3 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(art.id)}
                    className="p-2 sm:p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors cursor-pointer"
                    title="Delete article"
                  >
                    <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-5 sm:p-8 relative space-y-4 text-left max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg cursor-pointer p-1">✕</button>
            <h3 className="text-xl font-black text-white">{editId ? "Edit Article" : "Create New Article"}</h3>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Article Title *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Complete Guide to Buying a Pre-Owned Toyota Hilux in Windhoek"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white font-bold text-base sm:text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white text-base sm:text-xs"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-zinc-300 font-bold block mb-1">URL Slug (Auto-generated if empty)</label>
                  <input
                    type="text"
                    placeholder="e.g. toyota-hilux-buying-guide"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white font-mono text-base sm:text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Executive Summary *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="2-3 sentence overview for card previews and meta description..."
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white text-base sm:text-xs"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Cover Image URL</label>
                <input
                  required
                  type="text"
                  value={form.cover_image}
                  onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white font-mono text-base sm:text-xs"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Full Content Body (Paragraphs separated by double newlines) *</label>
                <textarea
                  required
                  rows={6}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white leading-relaxed text-base sm:text-xs"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Key Advisory Takeaways / Bullet Points (One per line)</label>
                <textarea
                  rows={3}
                  placeholder={"e.g. Always verify NaTIS blue document\nCheck coastal vehicles for chassis rust\nDemand a Revio 150-point diagnostic inspection"}
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 sm:p-2.5 text-white text-base sm:text-xs"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="rounded border-[#4C566A] text-orange-500 focus:ring-0"
                  />
                  <span>Published Live</span>
                </label>

                <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-[#4C566A] text-orange-500 focus:ring-0"
                  />
                  <span>Featured on Home</span>
                </label>
              </div>

              <div className="pt-3 flex flex-col sm:flex-row justify-end gap-2.5 sm:gap-3 border-t border-[#4C566A]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#2E3440] text-zinc-300 font-bold text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange text-center cursor-pointer"
                >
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
