"use client";

import React, { useEffect, useState } from "react";
import { getReviews } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Flame, Plus, Play, ExternalLink, RefreshCw } from "lucide-react";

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
    const data = await getReviews();
    setReviews(data);
    setLoading(false);
  }

  const handleImportVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncing(true);
    // Extract video ID from URL
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = youtubeUrl.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : "tgbNymZ7vqY";

    const newReview = {
      id: `rev-${Date.now()}`,
      title: `L.S Performance Video Analysis (${videoId})`,
      subtitle: "Imported automatically via YouTube Metadata Engine",
      youtube_url: youtubeUrl,
      youtube_video_id: videoId,
      thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      coverImage: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      rating: 9.8,
      category: "Supercars",
      author: "Liam Steenkamp",
      status: "published",
    };

    try {
      await supabase.from("reviews").insert([newReview]);
      setReviews([newReview, ...reviews]);
      setYoutubeUrl("");
      alert("YouTube Video Review Imported & Published to L.S Performance Hub!");
    } catch (err: any) {
      alert("Error importing review: " + err.message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="border-b border-[#4C566A] pb-5">
        <h1 className="text-2xl font-black text-white">L.S Performance Video Reviews CMS</h1>
        <p className="text-xs text-zinc-400">Import YouTube URLs to auto-extract high-res video thumbnails and metadata</p>
      </div>

      {/* Auto-Sync Form */}
      <div className="p-6 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-3 shadow-2xl">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          <Flame className="w-4 h-4 text-red-400" /> Auto-Import YouTube Video Review
        </h3>
        <form onSubmit={handleImportVideo} className="flex flex-col sm:flex-row gap-3">
          <input
            required
            type="url"
            placeholder="Paste YouTube Video URL (e.g. https://www.youtube.com/watch?v=tgbNymZ7vqY)..."
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            className="flex-1 bg-[#2E3440] border border-[#4C566A] rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-400"
          />
          <button
            type="submit"
            disabled={syncing}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Extracting..." : "Import Video Review"}
          </button>
        </form>
      </div>

      {/* Existing Reviews Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-black text-white">Published Video Reviews ({(Array.isArray(reviews) ? reviews : []).length})</h3>
        {loading ? (
          <p className="text-xs text-zinc-400 py-6">Loading reviews...</p>
        ) : (!Array.isArray(reviews) || reviews.length === 0) ? (
          <p className="text-xs text-zinc-400 py-6 text-center">No video reviews found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                  <img
                    src={r.thumbnail_url || r.coverImage || `https://img.youtube.com/vi/${r.youtube_video_id || "tgbNymZ7vqY"}/maxresdefault.jpg`}
                    alt={r.title || "Video thumbnail"}
                    className="object-cover w-full h-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white">
                      <Play className="w-5 h-5 fill-current" />
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-red-400 uppercase tracking-wider">{r.category || "Uncategorized"}</span>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{r.title || "Review Video"}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
