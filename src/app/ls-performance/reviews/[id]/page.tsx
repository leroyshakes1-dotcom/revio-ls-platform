"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Flame, ArrowLeft, Clock, Star, CheckCircle2, AlertTriangle, Play, ShieldCheck, Car } from "lucide-react";
import { MOCK_REVIEWS } from "@/data/reviews";
import { getReviewById, getVehicles } from "@/lib/data";

export default function ReviewDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [review, setReview] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      if (id) {
        try {
          const [revData, vehData] = await Promise.all([
            getReviewById(id),
            getVehicles()
          ]);
          setVehicles(vehData || []);
          if (revData) {
            setReview(revData);
          } else {
            const found = MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
            setReview(found);
          }
        } catch {
          const found = MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
          setReview(found);
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center text-white space-y-3 font-sans">
        <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-400 font-bold">Loading L.S Performance Review & Telemetry...</p>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="py-20 text-center text-white space-y-4 font-sans">
        <p className="text-lg font-bold">Review not found.</p>
        <Link href="/ls-performance" className="px-4 py-2 bg-red-600 rounded-xl text-xs font-bold hover:bg-red-500">
          Back to Reviews
        </Link>
      </div>
    );
  }

  // Smart vehicle matching: by vehicleId, youtube_video_id, or title
  const videoId = review.youtube_video_id || review.id;
  const matchedVehicle = vehicles.find((v) => 
    v.id === review.vehicleId || 
    (v.youtube_video_id && (v.youtube_video_id === videoId || v.youtube_video_id === review.id)) ||
    (v.make && review.title?.toLowerCase().includes(v.make.toLowerCase()) && review.title?.toLowerCase().includes(v.model?.toLowerCase()))
  );

  const embedUrl = review.videoUrl || (videoId ? `https://www.youtube.com/embed/${videoId}` : null);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left font-sans">
      <Link
        href="/ls-performance"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to L.S Performance Editorial Hub
      </Link>

      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-red-950 text-red-400 font-bold border border-red-800">
            {review.category || "Performance Review"}
          </span>
          <span>•</span>
          <span>Published {review.date || "2026"}</span>
          <span>•</span>
          <span>By {review.author || "Liam Steenkamp"}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
          {review.title}
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
          {review.subtitle || review.summary}
        </p>
      </div>

      {/* Embedded Video Player or Hero Image */}
      {embedUrl ? (
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-zinc-700 shadow-2xl bg-black">
          <iframe
            src={`${embedUrl}?autoplay=0&rel=0`}
            title={review.title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : review.coverImage ? (
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-zinc-700 shadow-2xl">
          <Image src={review.coverImage} alt={review.title} fill unoptimized className="object-cover" priority />
          <div className="absolute top-4 right-4 px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-md border border-red-500/60 text-white font-mono text-lg font-black shadow-ls-glow">
            LS RATING: <span className="text-red-400">{review.rating || 9.5} / 10</span>
          </div>
        </div>
      ) : null}

      {/* Telemetry Stats Bar */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-surface-card rounded-2xl border border-zinc-700 text-center font-mono">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">0-100 km/h Acceleration</span>
          <span className="text-base font-black text-white">{review.zeroToHundred || "4.1s"}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Top Speed</span>
          <span className="text-base font-black text-white">{review.topSpeed || "250 km/h"}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Engine Power</span>
          <span className="text-base font-black text-white">{review.powerOutput || "380 hp"}</span>
        </div>
      </div>

      {/* Sections Content */}
      <div className="space-y-6 text-zinc-300 text-sm leading-relaxed">
        {(review.sections || [
          { heading: "Comprehensive Road Test & Telemetry Analysis", content: review.summary || review.description || "Detailed telemetry analysis covering high-speed stability, braking efficiency, chassis rigidity, and everyday drivability in Namibian conditions." }
        ]).map((sec: any, idx: number) => (
          <div key={idx} className="space-y-2 p-6 rounded-2xl bg-surface-card border border-surface-border">
            <h2 className="text-lg font-bold text-white border-b border-zinc-800 pb-2">
              {sec.heading}
            </h2>
            <p className="text-zinc-300 leading-relaxed text-xs sm:text-sm">{sec.content}</p>
          </div>
        ))}
      </div>

      {/* Pros & Cons Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-surface-card rounded-2xl border border-zinc-700">
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> What We Loved
          </h4>
          <ul className="space-y-1 text-xs text-zinc-300">
            {(review.pros || ["Exceptional torque delivery and throttle response", "High desert gravel and dune composure", "Class-leading cabin refinement"]).map((p: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span> {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" /> Editorial Criticisms
          </h4>
          <ul className="space-y-1 text-xs text-zinc-300">
            {(review.cons || ["Performance comes with high fuel consumption", "Firm ride on rough gravel roads"]).map((c: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span> {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Verdict Box */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/60 to-dark-800 border border-red-500/40 space-y-2">
        <h3 className="text-base font-bold text-red-400">L.S Chief Editor Final Verdict</h3>
        <p className="text-sm font-semibold text-white leading-relaxed">
          {review.verdict || review.summary || "A top-tier performance vehicle built for extreme Namibian conditions. Highly recommended by L.S Performance."}
        </p>
      </div>

      {/* Matched Certified Vehicle Link */}
      {matchedVehicle ? (
        <div className="p-6 bg-surface-card rounded-2xl border border-orange-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
          <div>
            <span className="text-[10px] font-bold text-orange-400 uppercase block tracking-wider">Revio Certified Listing Available</span>
            <h4 className="font-bold text-white text-base">{matchedVehicle.title}</h4>
            <p className="text-xs text-zinc-400 mt-0.5">{matchedVehicle.conditionBadge} Tier • Deal Score {matchedVehicle.dealScore}/10 • {matchedVehicle.location}</p>
          </div>
          <Link
            href={`/marketplace/${matchedVehicle.id}`}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-ambient-glow whitespace-nowrap text-center transition-all"
          >
            View Vehicle & 150-Pt Report
          </Link>
        </div>
      ) : (
        <div className="p-6 bg-surface-card rounded-2xl border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase block">Marketplace Inventory</span>
            <h4 className="font-bold text-white text-sm">Looking to purchase a {review.title.split(' ')[0]}?</h4>
            <p className="text-xs text-zinc-400 mt-0.5">Explore our live verified inventory of certified pre-owned and new vehicles.</p>
          </div>
          <Link
            href="/marketplace"
            className="px-5 py-2.5 rounded-xl bg-surface-raised hover:bg-zinc-700 text-white font-bold text-xs whitespace-nowrap text-center border border-zinc-700 transition-all"
          >
            Browse Marketplace
          </Link>
        </div>
      )}
    </div>
  );
}
