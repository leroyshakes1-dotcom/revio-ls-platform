"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck, Flame, Car, Search, ArrowRight, CheckCircle2,
  UserCheck, DollarSign, GitCompare, Building2, User, ChevronRight,
  Sparkles, Zap, BookOpen, Award
} from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { MOCK_REVIEWS, LSReview } from "@/data/reviews";
import { getVehicles, getReviews } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import AIChatAssistant from "@/components/ai/AIChatAssistant";
import SellCarSection from "@/components/selling/SellCarSection";
import BuyingAdviceSection from "@/components/advice/BuyingAdviceSection";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import { formatCurrency } from "@/lib/utils";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [reviews, setReviews] = useState<LSReview[]>(MOCK_REVIEWS);

  useEffect(() => {
    getVehicles().then((d) => { if (d && d.length > 0) setVehicles(d as unknown as Vehicle[]); }).catch(() => { });
    getReviews().then((d) => { if (d && d.length > 0) setReviews(d as unknown as LSReview[]); }).catch(() => { });
  }, []);

  const featuredVehicles = Array.isArray(vehicles) ? vehicles.filter((v) => v.featured) : [];
  const featuredReview = Array.isArray(reviews) ? reviews[0] : undefined;

  return (
    <div className="bg-surface-base min-h-screen">

      {/* ────────────────────── HERO ────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Ambient glow background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-revio-orange/10 rounded-full blur-[120px]" />
          <div className="absolute top-20 left-10 w-64 h-64 bg-ls-red/8 rounded-full blur-[80px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

            {/* LEFT – Copy */}
            <div className="space-y-7">
              {/* Platform badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-revio-orange/10 border border-revio-orange/30 text-xs font-bold text-revio-orange tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5" />
                NAMIBIA'S MOST TRUSTED AUTOMOTIVE PLATFORM
              </div>

              {/* Headline */}
              <div className="space-y-2">
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-none tracking-tight">
                  Your Trusted<br />
                  Vehicle{" "}
                  <span className="text-gradient-orange">Buying</span>
                  <br />
                  and{" "}
                  <span className="text-gradient-orange">Selling</span>
                  <br />
                  Partner.
                </h1>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                Revio Automotive combines certified inspections, transparent Deal Scores, and professional guidance — paired with L.S Performance's independent expert reviews and video intelligence.
              </p>

              {/* Search */}
              <div className="flex items-center gap-2 bg-surface-card border border-surface-border rounded-xl p-1.5 max-w-lg shadow-card">
                <div className="flex items-center gap-2 flex-1 px-2">
                  <Search className="w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search make, model, or keyword..."
                    className="flex-1 text-sm text-slate-100 placeholder-slate-600 bg-transparent focus:outline-none"
                  />
                </div>
                <Link
                  href={`/marketplace?search=${encodeURIComponent(searchQuery)}`}
                  className="px-5 py-2.5 btn-revio text-white font-bold text-xs rounded-lg"
                >
                  Search
                </Link>
              </div>

              {/* CTA Row */}
              <div className="flex flex-wrap gap-3">
                <Link href="/marketplace"
                  className="btn-revio px-6 py-3 rounded-xl text-white font-bold text-sm flex items-center gap-2">
                  Browse Marketplace <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setConsultationOpen(true)}
                  className="px-6 py-3 bg-surface-card border border-surface-border hover:border-revio-orange/50 text-slate-300 hover:text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2"
                >
                  <UserCheck className="w-4 h-4 text-revio-orange" /> Book Consultation
                </button>
              </div>

              {/* Trust stats */}
              <div className="flex items-center gap-6 pt-2">
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-white">150-pt</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Inspection</p>
                </div>
                <div className="w-px h-8 bg-surface-border" />
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-white">N$ 0</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Consultation</p>
                </div>
                <div className="w-px h-8 bg-surface-border" />
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-revio-orange">Platinum</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Certification</p>
                </div>
              </div>
            </div>

            {/* RIGHT – Hero Car Image */}
            <div className="relative">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-surface-border shadow-card-hover">
                <Image
                  src={featuredVehicles[0]?.heroImage || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200"}
                  alt="Featured Vehicle"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-transparent to-transparent" />

                {/* Floating card */}
                <div className="absolute bottom-4 left-4 right-4 bg-surface-card/95 backdrop-blur-md border border-surface-border rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Featured Listing</p>
                    <p className="text-sm font-bold text-white line-clamp-1">{featuredVehicles[0]?.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500">From</p>
                    <p className="text-base font-display font-bold text-revio-orange">{formatCurrency(featuredVehicles[0]?.price || 0)}</p>
                  </div>
                </div>
              </div>

              {/* Glow beneath */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-revio-orange/15 blur-3xl rounded-full" />
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── ENTITY CARDS ──────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10 space-y-2">
          <p className="text-xs font-bold text-revio-orange uppercase tracking-[0.2em]">One Platform · Two Specialities</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">BUILT FOR EVERY PART OF YOUR JOURNEY</h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            From first search to final handshake — Revio and L.S Performance cover every step.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Revio Card */}
          <div className="relative bg-surface-card border border-surface-border rounded-2xl p-7 overflow-hidden group hover:border-revio-orange/50 hover:shadow-glow-orange transition-all duration-500">
            <div className="absolute top-0 right-0 w-64 h-64 bg-revio-orange/5 rounded-full blur-3xl group-hover:bg-revio-orange/10 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">REVIO AUTOMOTIVE</h3>
                  <p className="text-xs text-revio-orange font-semibold">Marketplace · Inspections · Consultations</p>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed">
                Certified 150-point inspections, Deal Score transparency, Platinum/Gold/Silver condition classifications, buying & selling assistance — across Windhoek, Swakopmund, and Walvis Bay.
              </p>

              <ul className="space-y-2 text-sm text-slate-300">
                {[
                  "Certified Dealer & Private Seller Marketplace",
                  "150-Point Paint, Compression & ECU Diagnostic",
                  "Free Consultation for Every Buyer & Seller",
                  "Admin-managed trim levels, specs & pricing",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-revio-orange flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex gap-3 pt-2">
                <Link href="/marketplace" className="btn-revio px-4 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5">
                  Browse Marketplace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button onClick={() => setConsultationOpen(true)}
                  className="px-4 py-2.5 bg-surface-overlay border border-surface-border hover:border-revio-orange/50 text-slate-300 font-bold text-xs rounded-xl transition-all">
                  Consultation
                </button>
              </div>
            </div>
          </div>

          {/* L.S Card */}
          <div className="relative bg-surface-card border border-surface-border rounded-2xl p-7 overflow-hidden group hover:border-ls-red/50 hover:shadow-glow-red transition-all duration-500">
            <div className="absolute top-0 right-0 w-64 h-64 bg-ls-red/5 rounded-full blur-3xl group-hover:bg-ls-red/10 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-ls-gradient flex items-center justify-center text-white shadow-glow-red">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">L.S PERFORMANCE</h3>
                  <p className="text-xs text-ls-red font-semibold">Video Reviews · Expert Ratings · Comparisons</p>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed">
                Professional video reviews, off-road telemetry, YouTube Shorts, manufacturer reliability intelligence, and spec-by-spec comparison matrices — integrated within every listing.
              </p>

              <ul className="space-y-2 text-sm text-slate-300">
                {[
                  "YouTube Full Reviews & Vertical Shorts",
                  "L.S Expert Scorecard Rating (0–10)",
                  "4-Vehicle Side-by-Side Comparison Tool",
                  "Dedicated L.S Hub with category filters",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-ls-red flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex gap-3 pt-2">
                <Link href="/ls-performance" className="btn-ls px-4 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5">
                  Watch Reviews <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href="/compare"
                  className="px-4 py-2.5 bg-surface-overlay border border-surface-border hover:border-ls-red/50 text-slate-300 font-bold text-xs rounded-xl transition-all">
                  Compare
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── MARKETPLACE PREVIEW ─────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-bold text-revio-orange uppercase tracking-[0.2em] mb-1">Verified & Deal-Scored</p>
            <h2 className="font-display text-2xl font-bold text-white">FEATURED VEHICLES</h2>
          </div>
          <Link href="/marketplace" className="text-xs font-bold text-revio-orange hover:text-revio-amber flex items-center gap-1 transition-colors">
            All Listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Marketplace type tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <Link href="/marketplace?type=dealer"
            className="flex items-center gap-3 p-4 bg-surface-card border border-surface-border rounded-xl hover:border-revio-orange/50 hover:shadow-glow-orange/20 transition-all group">
            <div className="w-9 h-9 rounded-lg bg-revio-orange/10 border border-revio-orange/20 flex items-center justify-center text-revio-orange group-hover:bg-revio-orange/20 transition-colors">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Certified Dealerships</p>
              <p className="text-xs text-slate-500">Brand New & Certified Pre-Owned from licensed dealers</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 ml-auto group-hover:text-revio-orange transition-colors" />
          </Link>
          <Link href="/marketplace?type=private"
            className="flex items-center gap-3 p-4 bg-surface-card border border-surface-border rounded-xl hover:border-surface-muted transition-all group">
            <div className="w-9 h-9 rounded-lg bg-surface-overlay border border-surface-border flex items-center justify-center text-slate-400 group-hover:bg-surface-overlay/80 transition-colors">
              <User className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Private Sellers</p>
              <p className="text-xs text-slate-500">Person-to-person listings with Revio inspection reports</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 ml-auto" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredVehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      </section>

      {/* ────────────────── CONDITION BADGES ──────────────── */}
      <section className="border-y border-surface-border bg-surface-raised">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-center mb-10 space-y-2">
            <p className="text-xs font-bold text-revio-orange uppercase tracking-[0.2em]">Official Standards</p>
            <h2 className="font-display text-3xl font-bold text-white">REVIO CONDITION CLASSIFICATIONS</h2>
            <p className="text-slate-500 text-sm">Every vehicle assessed by a certified Revio inspector.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(["Platinum", "Gold", "Silver"] as const).map((cond) => {
              const map = {
                Platinum: {
                  icon: <Sparkles className="w-6 h-6 text-badge-platinum" />,
                  color: "border-badge-platinum/30 hover:border-badge-platinum/60 hover:shadow-glow-cyan",
                  accent: "bg-badge-platinum/10",
                  desc: "Like-new. Zero accident history. 100% factory paint. Full authorised dealer service logbook.",
                  items: ["Zero accident record", "OEM paint 100–120µm verified", "Full dealer service logbook", "Revio Master Inspector signed"],
                },
                Gold: {
                  icon: <Award className="w-6 h-6 text-badge-gold" />,
                  color: "border-badge-gold/30 hover:border-badge-gold/60 hover:shadow-glow-gold",
                  accent: "bg-badge-gold/10",
                  desc: "Excellent mechanical health. Minor cosmetic wear. High purchase confidence rating.",
                  items: ["Mechanically verified", "Minor cosmetic wear only", "Complete service records", "Good Revio inspection score"],
                },
                Silver: {
                  icon: <ShieldCheck className="w-6 h-6 text-badge-silver" />,
                  color: "border-surface-muted hover:border-badge-silver/60",
                  accent: "bg-surface-overlay",
                  desc: "Roadworthy & mechanically safe. Standard wear documented. Great value for budget buyers.",
                  items: ["Roadworthy & safe", "Average mileage wear", "Minor items documented", "Affordable Namibian pricing"],
                },
              }[cond];
              return (
                <div key={cond} className={`bg-surface-card border rounded-2xl p-6 space-y-4 transition-all duration-300 cursor-pointer ${map.color}`}>
                  <div className={`w-12 h-12 rounded-xl ${map.accent} flex items-center justify-center`}>
                    {map.icon}
                  </div>
                  <RevioConditionBadge condition={cond} size="md" />
                  <p className="text-xs text-slate-400 leading-relaxed">{map.desc}</p>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {map.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-revio-orange flex-shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────────────── SELL YOUR CAR ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SellCarSection />
      </section>

      {/* ────────────────── L.S VIDEO HUB ────────────────── */}
      <section className="border-y border-surface-border bg-surface-raised">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-ls-red" />
                <p className="text-xs font-bold text-ls-red uppercase tracking-[0.2em]">L.S Performance</p>
              </div>
              <h2 className="font-display text-2xl font-bold text-white">LATEST EXPERT REVIEW</h2>
            </div>
            <Link href="/ls-performance" className="text-xs font-bold text-ls-red hover:text-red-400 flex items-center gap-1">
              All Reviews <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-surface-border shadow-card-hover">
              {featuredReview?.videoUrl ? (
                <iframe src={featuredReview.videoUrl} title={featuredReview.title} className="w-full h-full" allowFullScreen />
              ) : (
                <Image src={featuredReview?.coverImage || ""} alt={featuredReview?.title || ""} fill className="object-cover" />
              )}
            </div>

            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 bg-ls-red/10 border border-ls-red/30 text-ls-red font-bold text-xs rounded-full">
                {featuredReview?.category}
              </span>
              <h3 className="font-display text-xl font-bold text-white">{featuredReview?.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{featuredReview?.summary}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-ls-red">{featuredReview?.rating}</span>
                <span className="text-slate-500 font-bold">/ 10</span>
                <span className="text-xs text-slate-500">L.S Expert Rating</span>
              </div>
              <Link href={featuredReview?.id ? `/ls-performance/reviews/${featuredReview.id}` : "/ls-performance"}
                className="btn-ls inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white font-bold text-xs">
                Read Full Review <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── BUYING ADVICE ─────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BuyingAdviceSection />
      </section>

      {/* ────────────────── FINANCE ───────────────────────── */}
      <section className="border-y border-surface-border bg-surface-raised">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <FinanceCalculator initialPrice={1145000} />
        </div>
      </section>

      {/* ────────────────── AI ADVISOR ────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <AIChatAssistant />
      </section>

      {/* ────────────────── CONSULTATION CTA ─────────────── */}
      <section className="relative overflow-hidden bg-surface-card border-t border-surface-border">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-revio-orange/10 to-ls-red/10" />
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[600px] h-[200px] bg-revio-orange/10 blur-3xl rounded-full" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-revio-gradient mx-auto flex items-center justify-center text-white shadow-glow-orange">
            <UserCheck className="w-7 h-7" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            NOT SURE WHERE TO START?
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Our Revio specialists guide every buyer and seller at zero cost. Book a free diagnostic, purchase, or selling consultation today.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setConsultationOpen(true)}
              className="btn-revio px-8 py-3.5 rounded-xl text-white font-bold text-sm shadow-glow-orange"
            >
              Book Your Free Consultation
            </button>
            <Link href="/inspection"
              className="px-8 py-3.5 rounded-xl border border-surface-border text-slate-300 hover:text-white hover:border-surface-muted font-bold text-sm transition-all">
              Book Inspection
            </Link>
          </div>
        </div>
      </section>

      <ConsultationModal
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
        initialCategory="buying"
      />
    </div>
  );
}
