"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, Flame, Car, Search, ArrowRight, CheckCircle2,
  UserCheck, DollarSign, GitCompare, Building2, User, ChevronRight,
  Sparkles, Zap, BookOpen, Award, Play, Gauge, Shield, MapPin
} from "lucide-react";
import { Vehicle } from "@/data/vehicles";
import { LSReview } from "@/data/reviews";
import { getVehicles, getReviews } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import SellCarSection from "@/components/selling/SellCarSection";
import BuyingAdviceSection from "@/components/advice/BuyingAdviceSection";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [reviews, setReviews] = useState<LSReview[]>([]);
  const [featuredReview, setFeaturedReview] = useState<any>(null);
  const [loadingVehicles, setLoadingVehicles] = useState(true);

  useEffect(() => {
    getVehicles().then((d) => {
      if (d && d.length > 0) setVehicles(d as unknown as Vehicle[]);
      setLoadingVehicles(false);
    }).catch(() => { setLoadingVehicles(false); });

    // Fetch live latest video from L.S Performance YouTube channel
    fetch('/api/youtube')
      .then((r) => r.json())
      .then((data) => {
        if (data.videos && data.videos.length > 0) {
          const latest = data.videos[0];
          setFeaturedReview({
            id: latest.id,
            title: latest.title,
            summary: latest.description,
            coverImage: latest.thumbnail,
            videoUrl: `https://www.youtube.com/embed/${latest.id}`,
            category: latest.category || 'Performance Review',
            rating: 9.6,
            readTime: '8 min watch',
            author: 'Patrick Ileka',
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
  const heroCar = featuredVehicles[0] || vehicles[0] || null;

  return (
    <div className="bg-[#12161F] min-h-screen font-sans text-zinc-100 selection:bg-revio-orange selection:text-white">

      {/* ────────────────────── HERO SECTION ────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-16 lg:pb-28">
        {/* Ambient atmospheric orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-revio-orange/12 rounded-full blur-[140px]" />
          <div className="absolute top-1/3 -left-32 w-80 h-80 bg-ls-red/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-10 -right-20 w-96 h-96 bg-amber-500/8 rounded-full blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

            {/* LEFT COLUMN: Hero Copy & Actions (7 Cols) */}
            <div className="lg:col-span-7 space-y-7 text-left">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-revio-orange/15 border border-revio-orange/35 text-xs font-black text-revio-orange uppercase font-heading tracking-wider shadow-glow-orange">
                <ShieldCheck className="w-4 h-4 text-revio-orange" />
                <span>Namibia&apos;s Certified Automotive & Video Intelligence Hub</span>
              </div>

              {/* Master Headline */}
              <div className="space-y-1">
                <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[0.95] tracking-tight">
                  BUY & SELL WITH<br />
                  <span className="text-gradient-orange">UNCOMPROMISED</span><br />
                  CONFIDENCE.
                </h1>
              </div>

              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
                Revio Automotive unites 150-point verified diagnostic inspections and transparent Namibian Deal Scores with L.S Performance&apos;s independent expert road reviews and video telemetry.
              </p>

              {/* High Performance Search Form */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 bg-[#1E2530] border border-[#3A4556] focus-within:border-revio-cta rounded-2xl p-2 max-w-xl shadow-2xl transition-all"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3">
                  <Search className="w-5 h-5 text-zinc-400 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search make, model, or keyword (e.g. CLA, M340i, GLC 200, Tasman, Tunland, X1)..."
                    className="w-full text-xs sm:text-sm text-white placeholder-zinc-500 bg-transparent focus:outline-none font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 btn-revio text-white font-black uppercase font-heading tracking-wider text-xs rounded-xl cursor-pointer shadow-glow-orange transition-all whitespace-nowrap"
                >
                  Search Cars
                </button>
              </form>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap gap-3.5 pt-1">
                <Link
                  href="/marketplace"
                  className="btn-revio px-7 py-3.5 rounded-xl text-white font-black text-xs uppercase font-heading tracking-wider flex items-center gap-2 shadow-ambient-glow cursor-pointer"
                >
                  Browse Marketplace <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConsultationOpen(true)}
                  className="px-6 py-3.5 bg-[#1E2530] border border-[#3A4556] hover:border-revio-orange/60 text-zinc-200 hover:text-white font-black text-xs uppercase font-heading tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-revio-orange" /> Book Free Advisory
                </button>
              </div>

              {/* Key Platform Metric Stats */}
              <div className="flex items-center gap-6 pt-3 border-t border-[#2D3748]/80 max-w-lg">
                <div>
                  <p className="text-2xl font-black text-white font-tabular leading-tight">150-PT</p>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Diagnostic Check</p>
                </div>
                <div className="w-px h-8 bg-[#3A4556]" />
                <div>
                  <p className="text-2xl font-black text-revio-orange font-tabular leading-tight">N$ 0</p>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Advisory Cost</p>
                </div>
                <div className="w-px h-8 bg-[#3A4556]" />
                <div>
                  <p className="text-2xl font-black text-emerald-400 font-tabular leading-tight">100%</p>
                  <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Verified Titles</p>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Asymmetric Hero Vehicle Showcase (5 Cols) */}
            <div className="lg:col-span-5 relative">
              {heroCar ? (
              <div className="relative group rounded-3xl overflow-hidden border border-[#3A4556] bg-[#1E2530] shadow-card hover:shadow-glow-orange transition-all duration-500 hover:-translate-y-1">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                  <Image
                    src={heroCar.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"}
                    alt={heroCar.title || "Featured Vehicle"}
                    fill
                    unoptimized
                    priority
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E2530] via-transparent to-black/40" />

                  {/* Top floating pill */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                    <RevioConditionBadge condition={heroCar.conditionBadge || "Platinum"} size="md" />
                    <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-zinc-700 text-white font-black text-[10px] font-heading uppercase flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-revio-orange" /> Revio Spotlight
                    </span>
                  </div>

                  {/* Floating Specs Pill */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 bg-[#12161F]/95 backdrop-blur-md rounded-2xl border border-[#3A4556] flex items-center justify-between text-left shadow-2xl">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-black text-revio-orange uppercase tracking-wider font-heading block">
                        Verified Spotlight Inventory
                      </span>
                      <h4 className="font-black text-white text-base font-heading line-clamp-1">{heroCar.title}</h4>
                      <p className="text-xs text-zinc-300 font-bold font-tabular">
                        {formatCurrency(heroCar.price)} • {heroCar.location || "Windhoek"}
                      </p>
                    </div>
                    <Link
                      href={`/marketplace/${heroCar.id}`}
                      className="px-4 py-2.5 btn-revio text-white font-black text-xs uppercase font-heading tracking-wider rounded-xl whitespace-nowrap shadow-ambient-glow"
                    >
                      View Report
                    </Link>
                  </div>
                </div>
              </div>
              ) : (
              <div className="relative rounded-3xl overflow-hidden border border-[#3A4556] bg-[#1E2530] shadow-card">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1E2530] animate-pulse flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <Car className="w-12 h-12 text-revio-orange/40 mx-auto" />
                    <p className="text-xs text-zinc-500 font-bold font-heading uppercase">Loading Featured Inventory...</p>
                  </div>
                </div>
              </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ────────────────────── ARE YOU BUYING OR SELLING? DUAL GATEWAY ────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-10 mb-14 relative z-20">
        <div className="bg-[#161B24] border-2 border-revio-orange/40 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="px-3.5 py-1 rounded-full bg-revio-orange/20 text-revio-orange border border-revio-orange/40 text-[11px] font-black uppercase font-heading tracking-wider">
              Tailored Automotive Experience
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-heading tracking-wide uppercase">
              Are You Buying or Selling in Namibia?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300">
              Choose your journey below for dedicated tools, certified listings, instant valuations, and expert guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* BUYING GATEWAY CARD */}
            <div className="group relative bg-[#1E2530] border border-[#3A4556] hover:border-revio-orange/70 rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-300 hover:shadow-glow-orange flex flex-col justify-between text-left">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-revio-orange/20 border border-revio-orange/40 flex items-center justify-center text-revio-orange">
                    <Car className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-black uppercase font-heading tracking-wider">
                    Buyer Portal
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-white font-heading uppercase tracking-wide group-hover:text-revio-orange transition-colors">
                    I Want to Buy a Car
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    Explore 150-point diagnostic certified vehicles, brand new 0-km models, and verified private listings with fair Deal Scores.
                  </p>
                </div>

                {/* Quick Action Badges */}
                <div className="flex flex-wrap gap-2 pt-1 font-heading uppercase text-[11px]">
                  <Link
                    href="/marketplace?condition=new"
                    className="px-3 py-1.5 rounded-xl bg-[#12161F] border border-amber-500/30 text-amber-300 font-bold hover:bg-amber-500/20 transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" /> Brand New (0 km)
                  </Link>
                  <Link
                    href="/marketplace?condition=cpo"
                    className="px-3 py-1.5 rounded-xl bg-[#12161F] border border-[#2D3748] text-zinc-200 font-bold hover:border-revio-orange/50 transition-colors"
                  >
                    Certified Pre-Owned
                  </Link>
                  <Link
                    href="/compare"
                    className="px-3 py-1.5 rounded-xl bg-[#12161F] border border-[#2D3748] text-zinc-200 font-bold hover:border-revio-orange/50 transition-colors"
                  >
                    Compare 4 Cars
                  </Link>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2D3748] mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/marketplace"
                  className="flex-1 py-3.5 px-5 rounded-xl btn-revio text-white font-black text-xs uppercase font-heading tracking-wider flex items-center justify-center gap-2 shadow-ambient-glow"
                >
                  Browse Marketplace <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConsultationOpen(true)}
                  className="py-3.5 px-4 rounded-xl bg-[#12161F] border border-[#2D3748] hover:border-revio-orange/60 text-zinc-200 hover:text-white font-black text-xs uppercase font-heading tracking-wider transition-all"
                >
                  Buyer Advisory
                </button>
              </div>
            </div>

            {/* SELLING GATEWAY CARD */}
            <div className="group relative bg-[#1E2530] border border-[#3A4556] hover:border-ls-red/70 rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-300 hover:shadow-ls-glow flex flex-col justify-between text-left">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-ls-red/20 border border-ls-red/40 flex items-center justify-center text-ls-red">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-black uppercase font-heading tracking-wider">
                    Seller Portal
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-white font-heading uppercase tracking-wide group-hover:text-ls-red transition-colors">
                    I Want to Sell My Car
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    Get an instant AI valuation, multi-photo checklist appraisal, and connect with serious buyers or direct cash dealer buyers.
                  </p>
                </div>

                {/* Quick Action Badges */}
                <div className="flex flex-wrap gap-2 pt-1 font-heading uppercase text-[11px]">
                  <Link
                    href="/sell"
                    className="px-3 py-1.5 rounded-xl bg-[#12161F] border border-red-500/30 text-rose-300 font-bold hover:bg-red-500/20 transition-colors flex items-center gap-1"
                  >
                    <Flame className="w-3 h-3 text-rose-400" /> 2-Min Instant Valuation
                  </Link>
                  <Link
                    href="/inspection"
                    className="px-3 py-1.5 rounded-xl bg-[#12161F] border border-[#2D3748] text-zinc-200 font-bold hover:border-ls-red/50 transition-colors"
                  >
                    150-Pt Mobile Inspection
                  </Link>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2D3748] mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/sell"
                  className="flex-1 py-3.5 px-5 rounded-xl btn-ls text-white font-black text-xs uppercase font-heading tracking-wider flex items-center justify-center gap-2 shadow-ls-glow"
                >
                  Value & Sell Car <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/inspection"
                  className="py-3.5 px-4 rounded-xl bg-[#12161F] border border-[#2D3748] hover:border-ls-red/60 text-zinc-200 hover:text-white font-black text-xs uppercase font-heading tracking-wider transition-all text-center"
                >
                  Book Inspector
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────── BRAND VALUE PROPOSITIONS ────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">

          {/* Revio Automotive Card */}
          <div className="relative bg-[#1E2530] border border-[#3A4556] rounded-3xl p-8 overflow-hidden group hover:border-revio-orange/60 hover:shadow-glow-orange transition-all duration-500">
            <div className="absolute top-0 right-0 w-72 h-72 bg-revio-orange/8 rounded-full blur-3xl group-hover:bg-revio-orange/15 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl font-black text-white tracking-wide">REVIO AUTOMOTIVE</h3>
                  <p className="text-xs text-revio-orange font-extrabold font-heading uppercase">150-Point Certified · Guaranteed Integrity</p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                Every vehicle on the Revio Marketplace undergoes our thorough 150-point diagnostic inspection. Zero hidden collision damage, certified mechanical health, and transparent Deal Scores.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-200 font-medium">
                {[
                  "150-Point Digital Diagnostic Master Inspection",
                  "Platinum, Gold & Silver Condition Badge Standards",
                  "Algorithmic Deal Score & Market Fair-Value Matrix",
                  "Verified Namibian Dealerships & Private Sellers",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-revio-orange flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex gap-3 pt-3">
                <Link
                  href="/marketplace"
                  className="btn-revio px-5 py-3 rounded-xl text-white font-black text-xs uppercase font-heading tracking-wider flex items-center gap-1.5 shadow-ambient-glow"
                >
                  Browse Marketplace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => setConsultationOpen(true)}
                  className="px-5 py-3 bg-[#12161F] border border-[#2D3748] hover:border-revio-orange/60 text-zinc-300 font-black text-xs uppercase font-heading tracking-wider rounded-xl transition-all cursor-pointer"
                >
                  Book Free Advisory
                </button>
              </div>
            </div>
          </div>

          {/* L.S Performance Card */}
          <div className="relative bg-[#1E2530] border border-[#3A4556] rounded-3xl p-8 overflow-hidden group hover:border-ls-red/60 hover:shadow-ls-glow transition-all duration-500">
            <div className="absolute top-0 right-0 w-72 h-72 bg-ls-red/8 rounded-full blur-3xl group-hover:bg-ls-red/15 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl btn-ls flex items-center justify-center text-white shadow-ls-glow">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl font-black text-white tracking-wide">L.S PERFORMANCE</h3>
                  <p className="text-xs text-ls-red font-extrabold font-heading uppercase">Video Reviews · Expert Ratings · Patrick Ileka</p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                Professional road tests, sand dune 4x4 evaluations, YouTube channel sync, and vehicle comparison matrices by Chief Editor Patrick Ileka.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-200 font-medium">
                {[
                  "YouTube Reviews & Automatic Channel Sync",
                  "L.S 10-Point Scorecard & Telemetry Breakdown",
                  "4-Way Real Inventory Comparison Matrix",
                  "Namibian Desert Dune & Gravel Road Assessments",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-ls-red flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex gap-3 pt-3">
                <Link
                  href="/ls-performance"
                  className="btn-ls px-5 py-3 rounded-xl text-white font-black text-xs uppercase font-heading tracking-wider flex items-center gap-1.5 shadow-ls-glow"
                >
                  Watch Video Reviews <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/compare"
                  className="px-5 py-3 bg-[#12161F] border border-[#2D3748] hover:border-ls-red/60 text-zinc-300 font-black text-xs uppercase font-heading tracking-wider rounded-xl transition-all"
                >
                  Compare Vehicles
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ────────────────── FEATURED MARKETPLACE INVENTORY ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 text-left">
          <div>
            <p className="text-xs font-black text-revio-orange uppercase tracking-wider font-heading mb-1">
              Verified & Deal-Scored
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-wide">
              FEATURED VEHICLES IN NAMIBIA
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="text-xs font-black text-revio-orange hover:underline flex items-center gap-1 font-heading uppercase tracking-wider"
          >
            All Live Listings ({vehicles.length}) <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Dual Category Filters: Dealerships vs Private */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
          <Link
            href="/marketplace?condition=cpo"
            className="p-5 bg-[#1E2530] border border-[#3A4556] hover:border-revio-orange/60 rounded-2xl flex items-center gap-4 transition-all group shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-revio-orange/15 text-revio-orange flex items-center justify-center group-hover:bg-revio-orange group-hover:text-white transition-colors">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-white text-base font-heading">Certified Dealerships</h4>
              <p className="text-xs text-zinc-400">Brand New & Certified Pre-Owned from accredited Namibian dealers</p>
            </div>
          </Link>

          <Link
            href="/marketplace?condition=private"
            className="p-5 bg-[#1E2530] border border-[#3A4556] hover:border-emerald-500/60 rounded-2xl flex items-center gap-4 transition-all group shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-white text-base font-heading">Private Seller Verified</h4>
              <p className="text-xs text-zinc-400">Inspected private vehicles sold directly by verified vehicle owners</p>
            </div>
          </Link>
        </div>

        {/* Vehicle Cards Grid */}
        {loadingVehicles ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#1E2530] border border-[#2D3748] rounded-3xl overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#2E3440]" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-[#2E3440] rounded w-3/4" />
                  <div className="h-3 bg-[#2E3440] rounded w-1/2" />
                  <div className="h-5 bg-[#2E3440] rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredVehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredVehicles.slice(0, 6).map((vehicle, idx) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} isHero={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-[#1E2530] rounded-3xl border border-dashed border-zinc-700 space-y-4">
            <Car className="w-10 h-10 text-revio-orange/40 mx-auto" />
            <p className="text-sm font-black text-white font-heading uppercase">Featured Inventory Coming Soon</p>
            <p className="text-xs text-zinc-400">New L.S Performance verified vehicles will appear here once published via the CMS.</p>
            <Link href="/marketplace" className="inline-flex px-6 py-3 btn-revio text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow">
              Browse All Vehicles <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        )}
      </section>

      {/* ────────────────── CONDITION TIERS (METALLIC SYSTEM) ────────────────── */}
      <section className="border-t border-[#2D3748] bg-[#161B24] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-8">
          <div>
            <p className="text-xs font-black text-revio-orange uppercase tracking-wider font-heading mb-1">
              Standardized Transparency
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-wide">
              THE REVIO 3-TIER METALLIC BADGE SYSTEM
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
              Every listing is independently inspected and classified to ensure total peace of mind for buyers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(["Platinum", "Gold", "Silver"] as const).map((cond) => {
              const map = {
                Platinum: {
                  icon: <Award className="w-6 h-6 text-zinc-950" />,
                  headerBg: "bg-gradient-to-r from-[#E8E8E8] via-[#B8B8B8] to-[#F5F5F5] text-black",
                  cardBorder: "border-zinc-500/50 hover:border-zinc-300 shadow-platinum",
                  desc: "Like-new condition. Zero accident history, 100% factory paint thickness verified (100–120µm), and full authorized dealer service logbook.",
                  items: [
                    "Zero accident or structural repairs",
                    "OEM paint thickness verified",
                    "Full authorized dealer service logbook",
                    "Revio Master Inspector sign-off",
                  ],
                },
                Gold: {
                  icon: <ShieldCheck className="w-6 h-6 text-zinc-950" />,
                  headerBg: "bg-gradient-to-r from-[#D4AF37] via-[#F4E5A0] to-[#C59B27] text-zinc-950",
                  cardBorder: "border-amber-500/40 hover:border-amber-400 shadow-gold",
                  desc: "Excellent mechanical health. Minor superficial cosmetic wear only, full service history, and high purchase confidence rating.",
                  items: [
                    "Mechanically sound powertrain",
                    "Minor cosmetic stone chips only",
                    "Complete documented service record",
                    "Above 90% Revio Inspection Score",
                  ],
                },
                Silver: {
                  icon: <Shield className="w-6 h-6 text-zinc-950" />,
                  headerBg: "bg-gradient-to-r from-[#C0C0C0] via-[#E0E0E0] to-[#8A8A8A] text-zinc-950",
                  cardBorder: "border-zinc-600 hover:border-zinc-400 shadow-silver",
                  desc: "Roadworthy and mechanically safe. Average mileage wear items documented, exceptional budget value for price-conscious buyers.",
                  items: [
                    "Roadworthy & safety certified",
                    "Standard wear items documented",
                    "Verified roadworthy certificate",
                    "Exceptional Namibian value",
                  ],
                },
              }[cond];

              return (
                <div
                  key={cond}
                  className={`bg-[#1E2530] border rounded-3xl p-7 space-y-4 transition-all duration-300 ${map.cardBorder}`}
                >
                  <div className="flex items-center justify-between">
                    <RevioConditionBadge condition={cond} size="lg" />
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans">{map.desc}</p>
                  <ul className="space-y-2 text-xs text-zinc-200 font-medium">
                    {map.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-revio-orange flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────────────── SELL YOUR CAR SECTION ────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SellCarSection />
      </section>

      {/* ────────────────── ANGLED TRANSITION INTO L.S PERFORMANCE HUB ────────────────── */}
      <section className="relative bg-[#0D1B1E] border-t-2 border-ls-red/40 py-16 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-ls-red animate-pulse" />
                <p className="text-xs font-black text-ls-red uppercase font-heading tracking-wider">
                  L.S Performance • Patrick Ileka
                </p>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-wide">
                LATEST ROAD TESTS & TELEMETRY
              </h2>
            </div>
            <Link
              href="/ls-performance"
              className="text-xs font-black text-ls-red hover:underline flex items-center gap-1 font-heading uppercase tracking-wider"
            >
              All Video Reviews ({reviews.length}) <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#12161F] p-6 sm:p-8 rounded-3xl border border-[#2D3748] shadow-2xl">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-[#3A4556] shadow-card-hover bg-black">
              {featuredReview?.videoUrl ? (
                <iframe
                  src={`${featuredReview.videoUrl}?autoplay=0&rel=0`}
                  title={featuredReview.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <Image
                  src={featuredReview?.coverImage || "https://i.ytimg.com/vi/mxXhxszyen4/hqdefault.jpg"}
                  alt={featuredReview?.title || "Review"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 bg-ls-red/20 border border-ls-red/40 text-ls-red font-black text-xs font-heading uppercase rounded-full">
                  {featuredReview?.category || "Performance Review"}
                </span>
                <span className="text-xs text-zinc-400 font-heading">
                  By <strong>Patrick Ileka</strong>
                </span>
              </div>
              <h3 className="font-heading text-2xl sm:text-3xl font-black text-white leading-tight">
                {featuredReview?.title}
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3 font-sans">
                {featuredReview?.summary}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-ls-red font-tabular">{featuredReview?.rating || 9.6}</span>
                <span className="text-zinc-500 font-bold font-heading">/ 10</span>
                <span className="text-xs text-zinc-400 font-heading uppercase">L.S Scorecard</span>
              </div>
              <Link
                href={featuredReview?.id ? `/ls-performance/reviews/${featuredReview.id}` : "/ls-performance"}
                className="btn-ls inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-black text-xs uppercase font-heading tracking-wider shadow-ls-glow transition-all"
              >
                Watch Full Review & Notes <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── BUYING ADVICE ─────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BuyingAdviceSection />
      </section>

      {/* ────────────────── FINANCE CALCULATOR ───────────────────────── */}
      <section className="border-y border-[#2D3748] bg-[#161B24] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FinanceCalculator initialPrice={895000} />
        </div>
      </section>

      {/* ────────────────── CONSULTATION CTA ─────────────── */}
      <section className="relative overflow-hidden bg-[#1E2530] border-t border-[#3A4556]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-revio-orange/10 via-transparent to-ls-red/10" />
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[650px] h-[220px] bg-revio-orange/10 blur-3xl rounded-full" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-revio-gradient mx-auto flex items-center justify-center text-white shadow-glow-orange">
            <UserCheck className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-4xl sm:text-5xl font-black text-white tracking-wide">
            NOT SURE WHERE TO START?
          </h2>
          <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
            Speak directly with a Revio vehicle advisor. We assist with model selection, independent inspections, dealer negotiations, and finance pre-approvals across Namibia.
          </p>
          <button
            onClick={() => setConsultationOpen(true)}
            className="btn-revio px-8 py-4 rounded-xl text-white font-black text-xs sm:text-sm uppercase font-heading tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-ambient-glow"
          >
            Book Free Advisory Session <ArrowRight className="w-4 h-4" />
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
