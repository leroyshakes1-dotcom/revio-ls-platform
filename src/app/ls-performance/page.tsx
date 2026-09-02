"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, Play, Clock, ArrowRight, Star, Shield, Filter, Newspaper, User, Sparkles, Car } from "lucide-react";
import { MOCK_NEWS, LSReview } from "@/data/reviews";
import { getReviews } from "@/lib/data";

export default function LSPerformancePage() {
  const [reviews, setReviews] = useState<LSReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);

  useEffect(() => {
    // Fetch from YouTube API route with fallback to Supabase
    fetch('/api/youtube')
      .then((r) => r.json())
      .then((data) => {
        if (data.videos && data.videos.length > 0) {
          const ytReviews = data.videos.map((v: any) => ({
            id: v.id,
            title: v.title,
            summary: v.description,
            coverImage: v.thumbnail,
            videoUrl: `https://www.youtube.com/embed/${v.id}`,
            category: v.category || 'Performance Review',
            rating: 9.6,
            readTime: '8 min watch',
            author: 'Patrick Ileka',
            date: v.publishedAt || new Date().toISOString().split('T')[0]
          }));
          setReviews(ytReviews);
        } else {
          getReviews().then((data) => {
            if (data && data.length > 0) setReviews(data as unknown as LSReview[]);
          }).catch(() => { });
        }
        setLoadingReviews(false);
      })
      .catch(() => {
        getReviews().then((data) => {
          if (data && data.length > 0) setReviews(data as unknown as LSReview[]);
        }).catch(() => { });
        setLoadingReviews(false);
      });
  }, []);

  const categories = ["All", "Supercars", "4x4 & Offroad", "Performance Bakkies"];

  const filteredReviews = selectedCategory === "All"
    ? reviews
    : reviews.filter((r) => r.category === selectedCategory);

  const featured = reviews[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left font-sans">
      {/* Editorial Header Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#0D1B1E] via-[#0D1B1E] to-[#2D0B0E] border border-ls-red/40 shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-ls-red/20 text-ls-red border border-ls-red/50 text-xs font-black uppercase font-heading tracking-wider flex items-center gap-1.5 shadow-ls-glow">
            <Flame className="w-4 h-4 text-ls-red animate-pulse" /> L.S Performance Editorial Hub
          </span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-black text-white font-heading tracking-wide">
          PREMIER AUTOMOTIVE TELEMETRY & REVIEWS
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
          Authentic road tests, desert dune 4x4 evaluations, and independent buying verdicts produced and published by chief editor <strong className="text-white">Patrick Ileka</strong>.
        </p>
      </div>

      {/* Featured Cover Story */}
      {featured ? (
        <div className="p-8 rounded-3xl bg-[#12161F] border border-[#2D3748] shadow-2xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#3A4556] shadow-2xl group bg-black">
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
              onClick={() => setVideoModalUrl(featured.videoUrl || `https://www.youtube.com/embed/${featured.id}`)}
              className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/25 transition-all group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-ls-red hover:bg-red-500 text-white flex items-center justify-center shadow-ls-glow group-hover:scale-110 transition-transform">
                <Play className="w-7 h-7 fill-current ml-1" />
              </div>
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-heading text-zinc-400">
              <span className="px-2.5 py-0.5 rounded-full bg-ls-red/20 text-ls-red font-black uppercase border border-ls-red/40">
                {featured.category || "Review"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-zinc-500" /> {featured.readTime || "8 min watch"}
              </span>
              <span>•</span>
              <span className="text-zinc-300 font-bold">By Patrick Ileka</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading leading-tight tracking-wide">
              {featured.title || "Feature Review"}
            </h2>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans line-clamp-3">
              {featured.subtitle || featured.summary}
            </p>

            <div className="p-4 rounded-2xl bg-[#1A202C] border border-[#2D3748] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-zinc-400 uppercase font-heading">L.S Rating Scorecard</span>
                <p className="text-2xl font-black text-ls-red font-tabular">{featured.rating ?? "9.6"} / 10</p>
              </div>
              <Link
                href={`/ls-performance/reviews/${featured.id}`}
                className="px-5 py-2.5 rounded-xl btn-ls text-white font-black font-heading uppercase tracking-wider text-xs shadow-ls-glow flex items-center gap-1.5 cursor-pointer"
              >
                Watch & Read Review
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase font-heading tracking-wider whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? "btn-ls text-white shadow-ls-glow"
                : "bg-[#12161F] text-zinc-400 hover:text-white border border-[#2D3748]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReviews.map((review) => (
          <div
            key={review.id}
            className="group bg-[#12161F] border border-[#2D3748] hover:border-ls-red/50 rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black group">
                {review.coverImage && (
                  <Image
                    src={review.coverImage}
                    alt={review.title || ""}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <button
                  onClick={() => setVideoModalUrl(review.videoUrl || `https://www.youtube.com/embed/${review.id}`)}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-ls-red hover:bg-red-500 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </button>
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/80 text-white text-[10px] font-heading font-black">
                  LS {review.rating ?? "9.6"} / 10
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-ls-red font-bold font-heading">
                  <span>{review.category || "Review"}</span>
                  <span>•</span>
                  <span className="text-zinc-400">{review.readTime || "8 min watch"}</span>
                </div>
                <h3 className="text-base font-black text-white font-heading tracking-wide group-hover:text-ls-red transition-colors line-clamp-2">
                  {review.title}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 font-sans">{review.summary}</p>
              </div>
            </div>
            <div className="p-5 pt-0">
              <Link
                href={`/ls-performance/reviews/${review.id}`}
                className="w-full py-2.5 rounded-xl bg-[#1A202C] hover:btn-ls text-zinc-200 hover:text-white font-black font-heading uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 transition-all border border-[#2D3748] cursor-pointer"
              >
                Read Review & Details <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Namibian Automotive News Section */}
      {MOCK_NEWS.length > 0 && (
        <div className="p-8 rounded-3xl bg-[#12161F] border border-[#2D3748] space-y-6">
          <div className="flex items-center justify-between border-b border-[#2D3748] pb-4">
            <h2 className="text-xl font-black text-white font-heading tracking-wide flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-revio-orange" /> Namibian Automotive News & Industry Trends
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MOCK_NEWS.map((news) => (
              <div key={news.id} className="flex gap-4 bg-[#1A202C] p-4 rounded-2xl border border-[#2D3748]">
                {news.image && (
                  <div className="relative w-28 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-black">
                    <Image src={news.image} alt={news.title || ""} fill className="object-cover" />
                  </div>
                )}
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-black text-revio-orange font-heading uppercase">{news.category} • {news.date}</span>
                  <h4 className="text-sm font-black text-white font-heading line-clamp-2">{news.title}</h4>
                  <p className="text-xs text-zinc-400 line-clamp-2">{news.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {videoModalUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-4xl bg-[#12161F] border border-[#2D3748] rounded-3xl p-4 relative space-y-3">
            <button
              onClick={() => setVideoModalUrl(null)}
              className="absolute top-2 right-4 text-white text-2xl font-bold hover:text-ls-red cursor-pointer"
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
