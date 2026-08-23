"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, Play, Clock, ArrowRight, Star, Shield, Filter, Newspaper } from "lucide-react";
import { MOCK_REVIEWS, MOCK_NEWS, LSReview } from "@/data/reviews";
import { getReviews } from "@/lib/data";

export default function LSPerformancePage() {
  const [reviews, setReviews] = useState<LSReview[]>(MOCK_REVIEWS);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);

  useEffect(() => {
    // Fetch from YouTube API route
    fetch('/api/youtube')
      .then(r => r.json())
      .then(data => {
        if (data.videos && data.videos.length > 0) {
          // Map YouTube videos to LSReview format
          const ytReviews = data.videos.map((v: any) => ({
            id: v.id,
            title: v.title,
            summary: v.description,
            coverImage: v.thumbnail,
            videoUrl: `https://www.youtube.com/embed/${v.id}`,
            category: v.category || 'Performance Review',
            rating: 9.5,
            readTime: '5 min',
            author: 'Liam Steenkamp',
            date: v.publishedAt || new Date().toISOString().split('T')[0]
          }));
          setReviews(ytReviews);
        } else {
          // Keep MOCK_REVIEWS as fallback if no videos returned
          getReviews().then((data) => {
            if (data && data.length > 0) setReviews(data as unknown as LSReview[]);
          }).catch(() => { });
        }
      })
      .catch(() => {
        // Fallback to getReviews and MOCK_REVIEWS on error
        getReviews().then((data) => {
          if (data && data.length > 0) setReviews(data as unknown as LSReview[]);
        }).catch(() => { });
      });
  }, []);

  const categories = ["All", "Supercars", "4x4 & Offroad", "Performance Bakkies"];

  const filteredReviews = selectedCategory === "All"
    ? reviews
    : reviews.filter((r) => r.category === selectedCategory);

  const featured = reviews[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left">
      {/* Editorial Header Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-red-950/60 border border-red-500/40 shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-red-950 text-red-400 border border-red-800 text-xs font-extrabold flex items-center gap-1.5 shadow-ls-glow">
            <Flame className="w-4 h-4 text-red-500 animate-pulse" /> L.S Performance Editorial Hub
          </span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">
          PREMIER AUTOMOTIVE TELEMETRY & REVIEWS
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
          Comprehensive road tests, desert dune 4x4 evaluations, and independent buying verdicts from chief editor Liam Steenkamp.
        </p>
      </div>

      {/* Featured Cover Story */}
      {featured ? (
        <div className="p-8 rounded-3xl bg-surface-card border border-zinc-800 shadow-2xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-zinc-700 shadow-2xl group">
            {featured.coverImage && (
              <Image
                src={featured.coverImage}
                alt={featured.title || ""}
                fill
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            )}
            <button
              onClick={() => setVideoModalUrl(featured.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ")}
              className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/30 transition-all group"
            >
              <div className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-ls-glow group-hover:scale-110 transition-transform">
                <Play className="w-7 h-7 fill-current ml-1" />
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="px-2.5 py-0.5 rounded-full bg-red-950 text-red-400 font-bold border border-red-800">
                {featured.category || "Review"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {featured.readTime || "5 min"}
              </span>
              <span>•</span>
              <span>By {featured.author || "L.S Editorial"}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              {featured.title || "Feature Review"}
            </h2>
            <p className="text-xs text-zinc-300 leading-relaxed">{featured.subtitle || featured.summary}</p>

            <div className="p-4 rounded-xl bg-surface-raised border border-zinc-700 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase">L.S Rating Scorecard</span>
                <p className="text-2xl font-black text-red-400 font-mono">{featured.rating ?? "—"} / 10</p>
              </div>
              <Link
                href={`/ls-performance/reviews/${featured.id}`}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-ls-glow flex items-center gap-1.5"
              >
                Read Full Review
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 rounded-3xl bg-surface-card border border-dashed border-zinc-700 text-center">
          <Flame className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-300 font-bold">No Featured Reviews Available</p>
          <p className="text-zinc-500 text-xs mt-1">No reviews have been published yet. Trigger the YouTube Auto-Sync in the Staff CMS Portal to pull video reviews.</p>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === cat
              ? "bg-red-600 text-white shadow-ls-glow"
              : "bg-dark-800 text-zinc-400 hover:text-white border border-zinc-700"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Reviews Grid */}
      {filteredReviews.length === 0 ? (
        <div className="py-16 text-center">
          <Flame className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 font-bold">No reviews in this category yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <div key={review.id} className="group bg-surface-card border border-zinc-800 hover:border-red-500/50 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-raised group">
                  {review.coverImage && (
                    <Image src={review.coverImage} alt={review.title || ""} fill unoptimized className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                  <button
                    onClick={() => setVideoModalUrl(review.videoUrl || "https://www.youtube.com/embed/tgbNymZ7vqY")}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </button>
                  <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/80 text-white text-[10px] font-mono font-bold">
                    LS {review.rating ?? "—"} / 10
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-red-400 font-semibold">
                    <span>{review.category || "Review"}</span>
                    <span>•</span>
                    <span className="text-zinc-400">{review.readTime || "5 min"}</span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-red-400 transition-colors line-clamp-2">{review.title}</h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">{review.summary}</p>
                </div>
              </div>
              <div className="p-4 pt-0">
                <Link href={`/ls-performance/reviews/${review.id}`}
                  className="w-full py-2 rounded-xl bg-surface-raised hover:bg-red-600 text-zinc-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all">
                  Read Review <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Namibian Automotive News Section */}
      {MOCK_NEWS.length > 0 && (
        <div className="p-8 rounded-3xl bg-surface-card border border-zinc-800 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-700/60 pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-orange-400" /> Namibian Automotive News & Industry Trends
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MOCK_NEWS.map((news) => (
              <div key={news.id} className="flex gap-4 bg-surface-raised p-4 rounded-2xl border border-zinc-800">
                {news.image && (
                  <div className="relative w-28 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <Image src={news.image} alt={news.title || ""} fill className="object-cover" />
                  </div>
                )}
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold text-orange-400 uppercase">{news.category} • {news.date}</span>
                  <h4 className="text-sm font-bold text-white line-clamp-2">{news.title}</h4>
                  <p className="text-xs text-zinc-400 line-clamp-2">{news.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {videoModalUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-4xl bg-dark-900 border border-zinc-700 rounded-3xl p-4 relative space-y-3">
            <button
              onClick={() => setVideoModalUrl(null)}
              className="absolute top-2 right-4 text-white text-2xl font-bold hover:text-red-500"
            >
              ×
            </button>
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black">
              <iframe
                src={videoModalUrl}
                title="L.S Performance Video Review"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
