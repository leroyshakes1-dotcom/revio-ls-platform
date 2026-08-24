"use client";

import React, { useEffect, useState } from "react";
import { getReviews } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Flame, Plus, Play, ExternalLink, RefreshCw, Trash2, CheckCircle2 } from "lucide-react";

export default function CMSReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  async function loadReviews() {
    setLoading(true);
    let dbReviews: any[] = [];
    try {
      const data = await getReviews();
      if (Array.isArray(data)) dbReviews = data;
    } catch {
      dbReviews = [];
    }

    // Merge with localStorage custom reviews fallback
    let localReviews: any[] = [];
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_reviews");
        if (stored) localReviews = JSON.parse(stored);
      } catch {}
    }

    const merged = [...localReviews, ...dbReviews];
    // Unique by id
    const unique = merged.filter((item, idx, self) => idx === self.findIndex((t) => t.id === item.id));
    setReviews(unique);
    setLoading(false);
  }

  const handleImportVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncing(true);

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = youtubeUrl.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : "HWoyFd2jaZw";

    const newReview = {
      id: `rev-${Date.now()}`,
      title: `L.S Performance Video Review (${videoId})`,
      subtitle: "Imported automatically via YouTube Metadata Engine",
      youtube_url: youtubeUrl,
      youtube_video_id: videoId,
      thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      cover_image: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      rating: 9.8,
      category: "Performance Review",
      author: "Patrick Ileka",
      status: "published",
    };

    try {
      const { error } = await supabase.from("reviews").insert([newReview]);
      if (error) throw error;
    } catch (err: any) {
      console.warn("Supabase review insert warning:", err);
      alert("Error importing review: " + (err.message || "Unknown error"));
      setSyncing(false);
      return;
    }

    // Always update local state and localStorage fallback
    const updated = [newReview, ...reviews];
    setReviews(updated);
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_reviews");
        const existing = stored ? JSON.parse(stored) : [];
        localStorage.setItem("revio_custom_reviews", JSON.stringify([newReview, ...existing]));
      } catch {}
    }

    setYoutubeUrl("");
    setSyncing(false);
    alert("YouTube Video Review Imported & Published Live to L.S Performance Hub!");
  };

  const handleSyncAllChannelVideos = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/youtube");
      const data = await res.json();
      if (!data.videos || data.videos.length === 0) {
        alert("No videos returned from YouTube channel feed.");
        setSyncing(false);
        return;
      }

      const newReviews = data.videos.map((v: any) => ({
        id: `yt-${v.id}`,
        title: v.title,
        subtitle: v.description || "L.S Performance Road Test Review",
        youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
        youtube_video_id: v.id,
        thumbnail_url: v.thumbnail,
        cover_image: v.thumbnail,
        rating: 9.5,
        category: v.category || "Performance Review",
        author: "Patrick Ileka",
        status: "published",
        created_at: v.publishedAt ? new Date(v.publishedAt).toISOString() : new Date().toISOString(),
      }));

      // Insert into Supabase with upsert
      try {
        const { error } = await supabase.from("reviews").upsert(newReviews);
        if (error) console.warn("Supabase bulk upsert note:", error);
      } catch {}

      // Save to localStorage
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("revio_custom_reviews");
          const existing = stored ? JSON.parse(stored) : [];
          const combined = [...newReviews, ...existing];
          const unique = combined.filter((item, idx, self) => idx === self.findIndex((t) => t.id === item.id));
          localStorage.setItem("revio_custom_reviews", JSON.stringify(unique));
        } catch {}
      }

      await loadReviews();
      alert(`Success! Auto-synced ${newReviews.length} videos from L.S Performance YouTube channel!`);
    } catch (err: any) {
      alert("Error syncing YouTube channel: " + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video review?")) return;
    try {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw error;
    } catch (err: any) {
      alert("Error deleting review: " + err.message);
      return;
    }

    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_reviews");
        const existing = stored ? JSON.parse(stored) : [];
        localStorage.setItem("revio_custom_reviews", JSON.stringify(existing.filter((r: any) => r.id !== id)));
      } catch {}
    }
  };

  return (
    <div className="space-y-6 text-left font-sans text-zinc-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3748] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-ls-red/20 border border-ls-red/40 text-[10px] font-black text-ls-red font-heading uppercase tracking-wider flex items-center gap-1 shadow-ls-glow">
              <Flame className="w-3.5 h-3.5 fill-current" /> Live YouTube Channel Sync
            </span>
            <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">Channel: UCsTKxgcr4a8YMcTuIkhYVLw</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading uppercase tracking-wide flex items-center gap-2 mt-1">
            L.S Performance Video Reviews CMS
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Auto-syncs road test videos directly from official L.S Performance YouTube channel (<span className="font-mono text-revio-orange">UCsTKxgcr4a8YMcTuIkhYVLw</span>).</p>
        </div>
        <button
          onClick={handleSyncAllChannelVideos}
          disabled={syncing}
          className="px-5 py-3 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-60 text-white font-black text-xs font-heading uppercase tracking-wider rounded-xl shadow-ls-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing Channel..." : "Auto-Sync Live Channel (1-Click)"}
        </button>
      </div>

      {/* Auto-Sync Form */}
      <div className="p-6 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-4 shadow-2xl">
        <h3 className="text-sm font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
          <Flame className="w-4 h-4 text-ls-red" /> Import Video Review by YouTube URL
        </h3>
        <form onSubmit={handleImportVideo} className="flex flex-col sm:flex-row gap-3">
          <input
            required
            type="url"
            placeholder="Paste YouTube Video URL (e.g. https://www.youtube.com/watch?v=UnytYXbDsqM)..."
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            className="flex-1 bg-[#12161F] border border-[#2D3748] rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange font-medium"
          />
          <button
            type="submit"
            disabled={syncing}
            className="px-6 py-3 btn-revio text-white font-black text-xs font-heading uppercase tracking-wider rounded-xl shadow-ambient-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Extracting..." : "Import Video Review"}
          </button>
        </form>
      </div>

      {/* Existing Reviews Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-white font-heading uppercase tracking-wide">
            Published L.S Road Tests ({(Array.isArray(reviews) ? reviews : []).length})
          </h3>
          <span className="text-[11px] text-zinc-400 font-bold">Chief Editor: <span className="text-white">Patrick Ileka</span></span>
        </div>

        {loading ? (
          <p className="text-xs text-zinc-400 py-6">Loading video reviews...</p>
        ) : (!Array.isArray(reviews) || reviews.length === 0) ? (
          <p className="text-xs text-zinc-400 py-6 text-center">No video reviews found. Click "Auto-Sync Live Channel" above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {reviews.map((r) => (
              <div key={r.id} className="p-4 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-3 flex flex-col justify-between hover:border-ls-red/60 transition-all shadow-xl">
                <div className="space-y-2.5">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-[#2D3748]">
                    <img
                      src={r.thumbnail_url || r.cover_image || r.coverImage || `https://img.youtube.com/vi/${r.youtube_video_id || "UnytYXbDsqM"}/hqdefault.jpg`}
                      alt={r.title || "Video thumbnail"}
                      className="object-cover w-full h-full"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <div className="w-10 h-10 rounded-full bg-ls-red flex items-center justify-center text-white shadow-ls-glow">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-ls-red uppercase font-heading tracking-wider">{r.category || "Performance Review"}</span>
                    <h4 className="text-xs font-black text-white line-clamp-1 font-heading">{r.title || "Video Review"}</h4>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">{r.subtitle || r.summary || r.description || "L.S Performance Road Test"}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2D3748] flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-mono">ID: {r.youtube_video_id || r.youtubeId || r.id}</span>
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://www.youtube.com/watch?v=${r.youtube_video_id || r.youtubeId || r.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-colors"
                      title="Watch on YouTube"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-colors cursor-pointer"
                      title="Delete Review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
