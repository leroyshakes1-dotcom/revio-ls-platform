"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, Flame, Car, Search, ArrowRight, CheckCircle2,
  UserCheck, DollarSign, GitCompare, Building2, User, ChevronRight,
  Sparkles, Zap, BookOpen, Award, Play
} from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { MOCK_REVIEWS, LSReview } from "@/data/reviews";
import { getVehicles, getReviews } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import SellCarSection from "@/components/selling/SellCarSection";
import BuyingAdviceSection from "@/components/advice/BuyingAdviceSection";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import { formatCurrency } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [reviews, setReviews] = useState<LSReview[]>(MOCK_REVIEWS);
  const [featuredReview, setFeaturedReview] = useState<any>(MOCK_REVIEWS[0]);

  useEffect(() => {
    getVehicles().then((d) => { if (d && d.length > 0) setVehicles(d as unknown as Vehicle[]); }).catch(() => { });
    
    // Fetch live latest video from L.S Performance YouTube channel
    fetch('/api/youtube')
      .then(r => r.json())
      .then(data => {
        if (data.videos && data.videos.length > 0) {
          const latest = data.videos[0];
          setFeaturedReview({
            id: latest.id,
            title: latest.title,
            summary: latest.description,
            coverImage: latest.thumbnail,
            videoUrl: `https://www.youtube.com/embed/${latest.id}`,
            category: latest.category || 'Performance Review',
            rating: 9.5,
            readTime: '5 min',
            author: 'Liam Steenkamp',
            date: latest.publishedAt
          });
        } else {
          getReviews().then((d) => { 
            if (d && d.length > 0) {
              setReviews(d as unknown as LSReview[]);
              setFeaturedReview(d[0]);
            }
          }).catch(() => { });
        }
      })
      .catch(() => {
        getReviews().then((d) => { 
          if (d && d.length > 0) {
            setReviews(d as unknown as LSReview[]);
            setFeaturedReview(d[0]);
          }
        }).catch(() => { });
      });
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/marketplace?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/marketplace');
    }
  };

  const featuredVehicles = Array.isArray(vehicles) ? vehicles.filter((v) => v.featured) : [];

  return (
    <div className="bg-surface-base min-h-screen font-sans">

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
            <div className="space-y-7 text-left">
              {/* Platform badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-revio-orange/10 border border-revio-orange/30 text-xs font-bold text-revio-orange tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5" />
                NAMIBIA&apos;S MOST TRUSTED AUTOMOTIVE PLATFORM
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
                Revio Automotive combines certified inspections, transparent Deal Scores, and professional guidance — paired with L.S Performance&apos;s independent expert reviews and video intelligence.
              </p>

              {/* Search Form */}
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-surface-card border border-surface-border rounded-xl p-1.5 max-w-lg shadow-card">
                <div className="flex items-center gap-2 flex-1 px-2">
                  <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search make, model, or keyword (e.g. Hilux, GLC, Ranger)..."
                    className="flex-1 text-sm text-slate-100 placeholder-slate-600 bg-transparent focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 btn-revio text-white font-bold text-xs rounded-lg cursor-pointer transition-all"
                >
                  Search
                </button>
              </form>

              {/* CTA Row */}
              <div className="flex flex-wrap gap-3">
                <Link href="/marketplace"
                  className="btn-revio px-6 py-3 rounded-xl text-white font-bold text-sm flex items-center gap-2">
                  Browse Marketplace <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setConsultationOpen(true)}
                  className="px-6 py-3 bg-surface-card border border-surface-border hover:border-revio-orange/50 text-slate-300 hover:text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2 cursor-pointer"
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
                  unoptimized
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 p-4 bg-surface-card/90 backdrop-blur-md rounded-xl border border-surface-border flex items-center justify-between text-left">
                  <div>
                    <span className="text-[10px] font-bold text-revio-orange uppercase tracking-wider block">Featured Listing</span>
                    <h4 className="font-bold text-white text-sm">{featuredVehicles[0]?.title || "2024 Toyota Hilux GR-Sport"}</h4>
                    <p className="text-xs text-slate-400">{formatCurrency(featuredVehicles[0]?.price || 895000)} • {featuredVehicles[0]?.location || "Windhoek"}</p>
                  </div>
                  <Link href={`/marketplace/${featuredVehicles[0]?.id || "veh-1"}`} className="px-3.5 py-2 btn-revio text-white font-bold text-xs rounded-lg">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────── VALUE PROPS ────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">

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
                  <p className="text-xs text-revio-orange font-semibold">150-Point Certified · Guaranteed Integrity</p>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed">
                Every vehicle on the marketplace undergoes our rigorous 150-point digital inspection. Zero odometer rollback, verified mechanical and structural health, and transparent Deal Scores.
              </p>

              <ul className="space-y-2 text-sm text-slate-300">
                {[
                  "150-Point Digital Master Inspection Report",
                  "Platinum, Gold & Silver Condition Badges",
                  "AI Deal Score & Market Fair-Value Matrix",
                  "Verified Dealerships & Private Sellers",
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
                  className="px-4 py-2.5 bg-surface-overlay border border-surface-border hover:border-revio-orange/50 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer">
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
                Professional video reviews, off-road telemetry, YouTube road tests, manufacturer reliability intelligence, and spec-by-spec comparison matrices — integrated within every listing.
              </p>

              <ul className="space-y-2 text-sm text-slate-300">
                {[
                  "YouTube Full Reviews & Channel Auto-Sync",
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
        <div className="flex items-center justify-between mb-6 text-left">
          <div>
            <p className="text-xs font-bold text-revio-orange uppercase tracking-[0.2em] mb-1">Verified & Deal-Scored</p>
            <h2 className="font-display text-2xl font-bold text-white">FEATURED VEHICLES</h2>
          </div>
          <Link href="/marketplace" className="text-xs font-bold text-revio-orange hover:text-revio-amber flex items-center gap-1 transition-colors">
            All Listings ({vehicles.length}) <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2 Filter buttons: Dealership vs Private */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
          <Link href="/marketplace?type=dealer"
            className="p-5 bg-surface-card border border-surface-border hover:border-revio-orange/50 rounded-2xl flex items-center gap-4 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-revio-orange/10 text-revio-orange flex items-center justify-center group-hover:bg-revio-orange group-hover:text-white transition-colors">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Certified Dealerships</h4>
              <p className="text-xs text-slate-500">Brand New & Certified Pre-Owned from accredited Namibian dealers</p>
            </div>
          </Link>

          <Link href="/marketplace?type=private"
            className="p-5 bg-surface-card border border-surface-border hover:border-revio-orange/50 rounded-2xl flex items-center gap-4 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Private Seller Verified</h4>
              <p className="text-xs text-slate-500">Inspected private vehicles sold directly by verified vehicle owners</p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredVehicles.slice(0, 6).map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </section>

      {/* ────────────────── CONDITION TIERS ────────────────── */}
      <section className="border-t border-surface-border bg-surface-raised py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-8">
          <div>
            <p className="text-xs font-bold text-revio-orange uppercase tracking-[0.2em] mb-1">Standardized Transparency</p>
            <h2 className="font-display text-2xl font-bold text-white">THE REVIO 3-TIER BADGE SYSTEM</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">Every vehicle is rigorously classified to ensure complete peace of mind.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(["Platinum", "Gold", "Silver"] as const).map((cond) => {
              const map = {
                Platinum: {
                  icon: <Award className="w-6 h-6 text-badge-platinum" />,
                  color: "border-badge-platinum/40 hover:border-badge-platinum shadow-platinum",
                  accent: "bg-surface-overlay",
                  desc: "Like-new. Zero accident history. 100% factory paint. Full authorised dealer service logbook.",
                  items: ["Zero accident record", "OEM paint 100–120µm verified", "Full dealer service logbook", "Revio Master Inspector signed"],
                },
                Gold: {
                  icon: <ShieldCheck className="w-6 h-6 text-badge-gold" />,
                  color: "border-badge-gold/40 hover:border-badge-gold shadow-gold",
                  accent: "bg-surface-overlay",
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
                <div key={cond} className={`bg-surface-card border rounded-2xl p-6 space-y-4 transition-all duration-300 ${map.color}`}>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-left">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-ls-red" />
                <p className="text-xs font-bold text-ls-red uppercase tracking-[0.2em]">L.S Performance</p>
              </div>
              <h2 className="font-display text-2xl font-bold text-white">LATEST EXPERT ROAD TEST & REVIEW</h2>
            </div>
            <Link href="/ls-performance" className="text-xs font-bold text-ls-red hover:text-red-400 flex items-center gap-1">
              All Reviews <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-surface-border shadow-card-hover bg-black">
              {featuredReview?.videoUrl ? (
                <iframe 
                  src={`${featuredReview.videoUrl}?autoplay=0&rel=0`} 
                  title={featuredReview.title} 
                  className="w-full h-full" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen 
                />
              ) : (
                <Image src={featuredReview?.coverImage || "https://i.ytimg.com/vi/mxXhxszyen4/hqdefault.jpg"} alt={featuredReview?.title || "Review"} fill unoptimized className="object-cover" />
              )}
            </div>

            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 bg-ls-red/10 border border-ls-red/30 text-ls-red font-bold text-xs rounded-full">
                {featuredReview?.category || "Performance Review"}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">{featuredReview?.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{featuredReview?.summary}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-ls-red">{featuredReview?.rating || 9.5}</span>
                <span className="text-slate-500 font-bold">/ 10</span>
                <span className="text-xs text-slate-500">L.S Expert Rating</span>
              </div>
              <Link href={featuredReview?.id ? `/ls-performance/reviews/${featuredReview.id}` : "/ls-performance"}
                className="btn-ls inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white font-bold text-xs transition-all">
                Read Full Review & Telemetry <ArrowRight className="w-4 h-4" />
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
          <FinanceCalculator initialPrice={895000} />
        </div>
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
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            Speak to a Revio vehicle advisor. We assist with model selection, inspection bookings, dealer negotiations, and finance pre-approvals across Namibia.
          </p>
          <button
            onClick={() => setConsultationOpen(true)}
            className="btn-revio px-8 py-4 rounded-xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-ambient-glow"
          >
            Book Free Consultation <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <ConsultationModal
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
      />
    </div>
  );
}
