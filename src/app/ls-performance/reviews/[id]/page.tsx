"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Flame, ArrowLeft, Clock, Star, CheckCircle2, AlertTriangle, Play, ShieldCheck } from "lucide-react";
import { MOCK_REVIEWS } from "@/data/reviews";
import { MOCK_VEHICLES } from "@/data/vehicles";
import { getReviewById } from "@/lib/data";

export default function ReviewDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [review, setReview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      if (id) {
        try {
          const data = await getReviewById(id);
          if (data) {
            setReview(data);
          } else {
            setReview(MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0]);
          }
        } catch (e) {
          setReview(MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0]);
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return <div className="p-12 text-center text-white">Loading review...</div>;
  }

  if (!review) {
    return <div className="p-12 text-center text-white">Review not found.</div>;
  }

  const matchedVehicle = MOCK_VEHICLES.find((v) => v.id === review.vehicleId);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      <Link
        href="/ls-performance"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to L.S Performance Editorial Hub
      </Link>

      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <span className="px-3 py-1 rounded-full bg-red-950 text-red-400 font-bold border border-red-800">
            {review.category}
          </span>
          <span>•</span>
          <span>Published {review.date || "August 2026"}</span>
          <span>•</span>
          <span>By {review.author}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
          {review.title}
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
          {review.subtitle}
        </p>
      </div>

      {/* Hero Image */}
      <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-zinc-700 shadow-2xl">
        <Image src={review.coverImage} alt={review.title} fill className="object-cover" priority />
        <div className="absolute top-4 right-4 px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-md border border-red-500/60 text-white font-mono text-lg font-black shadow-ls-glow">
          LS RATING: <span className="text-red-400">{review.rating} / 10</span>
        </div>
      </div>

      {/* Telemetry Stats Bar */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-dark-800 rounded-2xl border border-zinc-700 text-center font-mono">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">0-100 km/h Acceleration</span>
          <span className="text-base font-black text-white">{review.zeroToHundred || "3.4s"}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Top Speed</span>
          <span className="text-base font-black text-white">{review.topSpeed || "310 km/h"}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Engine Power</span>
          <span className="text-base font-black text-white">{review.powerOutput || "518 hp"}</span>
        </div>
      </div>

      {/* Sections Content */}
      <div className="space-y-8 text-zinc-300 text-sm leading-relaxed">
        {(review.sections || [
          { heading: "Track Telemetry & Track Test", content: review.summary || "Complete high-speed track testing and telemetry breakdown." }
        ]).map((sec: any, idx: number) => (
          <div key={idx} className="space-y-3">
            <h2 className="text-xl font-bold text-white border-b border-zinc-800 pb-2">
              {sec.heading}
            </h2>
            <p>{sec.content}</p>
          </div>
        ))}
      </div>

      {/* Pros & Cons Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-dark-800 rounded-2xl border border-zinc-700">
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> What We Loved
          </h4>
          <ul className="space-y-1 text-xs text-zinc-300">
            {(review.pros || ["Exhilarating twin-turbo acceleration", "Razor-sharp chassis tuning", "High desert durability"]).map((p: string, idx: number) => (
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
            {(review.cons || ["High fuel consumption during track testing", "Premium price tag"]).map((c: string, idx: number) => (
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
      {matchedVehicle && (
        <div className="p-6 bg-dark-800 rounded-2xl border border-orange-500/40 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-orange-400 uppercase block">Revio Certified Listing Available</span>
            <h4 className="font-bold text-white">{matchedVehicle.title}</h4>
            <p className="text-xs text-zinc-400">{matchedVehicle.conditionBadge} Condition • Deal Score {matchedVehicle.dealScore}</p>
          </div>
          <Link
            href={`/marketplace/${matchedVehicle.id}`}
            className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-ambient-glow whitespace-nowrap"
          >
            View Vehicle & Inspection
          </Link>
        </div>
      )}
    </div>
  );
}
