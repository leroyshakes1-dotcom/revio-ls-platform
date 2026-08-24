"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowUpRight, Flame, ShieldCheck, Building2, User, GitCompare, Heart, Sparkles, Gauge } from "lucide-react";
import { Vehicle } from "@/data/vehicles";
import { formatCurrency, formatNumber, calculateMonthlyInstalment } from "@/lib/utils";
import RevioConditionBadge from "./RevioConditionBadge";
import DealScoreGauge from "./DealScoreGauge";
import { calculateDealScore } from "@/lib/dealScore";
import { supabase } from "@/lib/supabase";
import { useCurrency } from "@/lib/currencyContext";

interface VehicleCardProps {
  vehicle: Vehicle;
  isHero?: boolean;
  onCompareAdd?: (id: string) => void;
  isInCompare?: boolean;
}

export default function VehicleCard({ vehicle, isHero = false, onCompareAdd, isInCompare }: VehicleCardProps) {
  const { selectedCurrency, formatConverted } = useCurrency();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const dealResult = calculateDealScore({
    price: vehicle.price,
    marketPrice: vehicle.marketPrice,
    mileage: vehicle.mileage,
    year: vehicle.year,
    conditionClass: vehicle.conditionBadge,
    serviceHistory: vehicle.serviceHistory,
    owners: vehicle.owners,
    inspectionScore: vehicle.inspectionScore,
  });

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (saved) {
          await supabase.from("saved_vehicles").delete().eq("user_id", user.id).eq("vehicle_id", vehicle.id);
          setSaved(false);
        } else {
          await supabase.from("saved_vehicles").insert([{ user_id: user.id, vehicle_id: vehicle.id }]);
          setSaved(true);
        }
      } else {
        // Guest mode localStorage
        const raw = localStorage.getItem("revio_saved_vehicles");
        let list: string[] = raw ? JSON.parse(raw) : [];
        if (list.includes(vehicle.id)) {
          list = list.filter((id) => id !== vehicle.id);
          setSaved(false);
        } else {
          list.push(vehicle.id);
          setSaved(true);
        }
        localStorage.setItem("revio_saved_vehicles", JSON.stringify(list));
      }
    } catch {
      setSaved(!saved);
    } finally {
      setSaving(false);
    }
  };

  const imageSrc = vehicle.youtube_video_id
    ? `https://i.ytimg.com/vi/${vehicle.youtube_video_id}/hqdefault.jpg`
    : vehicle.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80";

  return (
    <div
      className={`group relative bg-[#1E2530] border border-[#3A4556] hover:border-revio-cta rounded-3xl overflow-hidden shadow-card hover:shadow-glow-orange transition-all duration-500 hover:-translate-y-1.5 flex flex-col justify-between text-left ${
        isHero ? "md:col-span-2 md:flex-row" : ""
      }`}
    >
      {/* ── IMAGE WRAPPER ── */}
      <div className={`relative overflow-hidden bg-black/60 ${isHero ? "md:w-1/2 aspect-[16/10]" : "aspect-[16/10] w-full"}`}>
        <Image
          src={imageSrc}
          alt={vehicle.title || "Vehicle"}
          fill
          unoptimized
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E2530] via-transparent to-black/30" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
          <div className="flex flex-wrap items-center gap-1.5">
            <RevioConditionBadge condition={vehicle.conditionBadge || "Platinum"} size="sm" />
            {vehicle.youtube_video_id && (
              <span className="px-2 py-0.5 rounded-full bg-ls-red text-white text-[9px] font-black uppercase font-heading tracking-wider flex items-center gap-1 shadow-ls-glow">
                <Flame className="w-3 h-3 fill-current" /> L.S Video Review
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold font-heading uppercase flex items-center gap-1 backdrop-blur-md border ${
                vehicle.sellerType === "Certified Dealer"
                  ? "bg-revio-orange/20 border-revio-orange/40 text-revio-orange"
                  : "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
              }`}
            >
              {vehicle.sellerType === "Certified Dealer" ? (
                <>
                  <Building2 className="w-3 h-3" /> Dealer Certified
                </>
              ) : (
                <>
                  <User className="w-3 h-3" /> Private Verified
                </>
              )}
            </span>

            <button
              onClick={handleToggleFavorite}
              title="Save vehicle"
              className="p-1.5 rounded-full bg-black/70 border border-zinc-700 text-rose-500 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-md"
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? "fill-rose-500 text-rose-500" : "text-zinc-300"}`} />
            </button>
          </div>
        </div>

        {/* Bottom Price on image (mobile/compact) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between z-10">
          <div>
            <span className="text-[9px] text-zinc-400 font-black uppercase tracking-wider font-heading block">
              {vehicle.listingCategory === "new" ? "Brand New" : "Certified Pre-Owned"}
            </span>
            <p className="text-2xl font-black text-white font-tabular leading-tight drop-shadow-md">
              {formatCurrency(vehicle.price)}
            </p>
            {selectedCurrency !== "NAD" && (
              <p className="text-[10px] text-zinc-300 font-bold">{formatConverted(vehicle.price)}</p>
            )}
          </div>
          <DealScoreGauge dealScore={vehicle.dealScore || 9.4} dealResult={dealResult} size="sm" />
        </div>
      </div>

      {/* ── CARD BODY ── */}
      <div className={`p-5 space-y-3 flex-1 flex flex-col justify-between ${isHero ? "md:w-1/2" : ""}`}>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-medium">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-bold text-white font-tabular">{vehicle.year}</span>
              <span>•</span>
              <span className="font-semibold text-zinc-300">{vehicle.make}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-zinc-400">
                <MapPin className="w-3 h-3 text-revio-orange" /> {vehicle.location || "Windhoek"}
              </span>
            </div>
            {vehicle.dealership && (
              <span className="text-[10px] text-revio-orange font-bold font-heading truncate max-w-[120px]">
                {vehicle.dealership}
              </span>
            )}
          </div>

          <h3 className="text-lg font-black text-white font-heading tracking-wide group-hover:text-revio-orange transition-colors line-clamp-1">
            {vehicle.title}
          </h3>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-[#12161F] border border-[#2D3748] p-2 rounded-xl text-center">
              <span className="text-zinc-500 block text-[9px] uppercase font-bold font-heading">Mileage</span>
              <span className="font-black text-zinc-200 font-tabular truncate block">
                {formatNumber(vehicle.mileage)} km
              </span>
            </div>
            <div className="bg-[#12161F] border border-[#2D3748] p-2 rounded-xl text-center">
              <span className="text-zinc-500 block text-[9px] uppercase font-bold font-heading">Power</span>
              <span className="font-black text-revio-orange font-tabular truncate block">
                {vehicle.horsepower || vehicle.specs?.horsepower || 220} HP
              </span>
            </div>
            <div className="bg-[#12161F] border border-[#2D3748] p-2 rounded-xl text-center">
              <span className="text-zinc-500 block text-[9px] uppercase font-bold font-heading">Gearbox</span>
              <span className="font-black text-zinc-200 font-heading truncate block">
                {vehicle.transmission?.split(" ")[0] || "Automatic"}
              </span>
            </div>
          </div>
        </div>

        {/* ── CARD FOOTER ACTIONS ── */}
        <div className="pt-2 flex items-center gap-2">
          <Link
            href={`/marketplace/${vehicle.id}`}
            className="flex-1 py-3 px-4 rounded-xl btn-revio text-white font-black text-xs uppercase font-heading tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-ambient-glow"
          >
            View Vehicle & 150-Pt Report <ArrowUpRight className="w-4 h-4" />
          </Link>
          {onCompareAdd && (
            <button
              type="button"
              onClick={() => onCompareAdd(vehicle.id)}
              title={isInCompare ? "In Comparison" : "Add to Comparison"}
              className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isInCompare
                  ? "bg-revio-orange/20 border-revio-orange text-revio-orange shadow-glow-orange"
                  : "bg-[#12161F] border-[#2D3748] text-zinc-400 hover:border-revio-orange/60 hover:text-white"
              }`}
            >
              <GitCompare className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
