"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowUpRight, Flame, ShieldCheck, Building2, User, GitCompare, Heart } from "lucide-react";
import { Vehicle } from "@/data/vehicles";
import { formatCurrency, formatNumber, calculateMonthlyInstalment } from "@/lib/utils";
import RevioConditionBadge from "./RevioConditionBadge";
import DealScoreGauge from "./DealScoreGauge";
import { calculateDealScore } from "@/lib/dealScore";
import { supabase } from "@/lib/supabase";
import { useCurrency } from "@/lib/currencyContext";

interface VehicleCardProps {
  vehicle: Vehicle;
  onCompareAdd?: (id: string) => void;
  isInCompare?: boolean;
}

export default function VehicleCard({ vehicle, onCompareAdd, isInCompare }: VehicleCardProps) {
  const { selectedCurrency, formatConverted } = useCurrency();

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

  return (
    <div className="group bg-surface-card border border-surface-border hover:border-revio-orange/50 rounded-2xl overflow-hidden shadow-card hover:shadow-glow-orange transition-all duration-400 hover:-translate-y-1 flex flex-col">

      {/* ── IMAGE ── */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-overlay">
        <Image
          src={vehicle.youtube_video_id ? `https://img.youtube.com/vi/${vehicle.youtube_video_id}/maxresdefault.jpg` : vehicle.heroImage}
          alt={vehicle.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex items-center gap-1">
            <RevioConditionBadge condition={vehicle.conditionBadge} size="sm" />
            {vehicle.youtube_video_id && (
              <span className="px-2 py-0.5 rounded-full bg-red-600/90 text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
                <Flame className="w-3 h-3 fill-current" /> Video Review
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 backdrop-blur-sm ${
              vehicle.sellerType === "Certified Dealer"
                ? "bg-revio-orange/20 border border-revio-orange/30 text-revio-orange"
                : "bg-surface-card/80 border border-surface-border text-slate-300"
            }`}>
              {vehicle.sellerType === "Certified Dealer"
                ? <><Building2 className="w-3 h-3" /> Certified</>
                : <><User className="w-3 h-3" /> Private</>}
            </span>
            <button
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                  alert("Please sign in to save vehicles to your account.");
                  return;
                }
                const { data, error } = await supabase
                  .from("saved_vehicles")
                  .insert([{ user_id: user.id, vehicle_id: vehicle.id }]);
                if (error) {
                  if (error.code === "23505") { // Unique constraint violation
                    // Remove if already favorited
                    await supabase
                      .from("saved_vehicles")
                      .delete()
                      .eq("user_id", user.id)
                      .eq("vehicle_id", vehicle.id);
                    alert("Vehicle removed from saved list.");
                  } else {
                    alert("Error saving vehicle: " + error.message);
                  }
                } else {
                  alert("Vehicle saved successfully!");
                }
              }}
              className="p-1.5 rounded-full bg-surface-card/80 border border-surface-border text-rose-500 hover:scale-110 active:scale-95 transition-all"
            >
              <svg className="w-3.5 h-3.5 fill-current text-rose-500" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Bottom overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">{vehicle.listingCategory}</p>
            <p className="text-xl font-display font-bold text-white">{formatCurrency(vehicle.price)}</p>
            <p className="text-[10px] font-extrabold text-revio-orange font-mono tracking-tight">
              {calculateMonthlyInstalment(vehicle.price)}
            </p>
            {selectedCurrency !== 'NAD' && (
              <p className="text-[10px] text-zinc-400">{formatConverted(vehicle.price)}</p>
            )}
          </div>
          <DealScoreGauge dealScore={vehicle.dealScore} dealResult={dealResult} size="sm" />
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="p-4 space-y-3 flex-1">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium mb-0.5">
            <div className="flex items-center gap-1.5 truncate">
              <span>{vehicle.year}</span>
              <span>·</span>
              <span>{vehicle.make}</span>
              <span>·</span>
              <MapPin className="w-3 h-3 text-revio-orange" />
              <span>{vehicle.location}</span>
            </div>
            {vehicle.dealership && (
              <Link
                href={`/dealers/${vehicle.dealership.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="text-[10px] text-revio-orange font-bold hover:underline truncate max-w-[120px]"
              >
                {vehicle.dealership}
              </Link>
            )}
          </div>
          <h3 className="text-sm font-bold text-white group-hover:text-revio-orange transition-colors line-clamp-1">
            {vehicle.title}
          </h3>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          {[
            { label: "Mileage", value: `${formatNumber(vehicle.mileage)} km` },
            { label: "Power",   value: `${vehicle.horsepower} HP` },
            { label: "Gearbox", value: vehicle.transmission?.split("-")[0] || "N/A" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-surface-overlay border border-surface-border p-1.5 rounded-lg text-center">
              <span className="text-slate-500 block text-[9px] uppercase font-bold">{label}</span>
              <span className="font-semibold text-slate-200 truncate block">{value}</span>
            </div>
          ))}
        </div>

        {/* L.S badge */}
        {vehicle.youtubeReviewUrl && (
          <div className="flex items-center gap-1.5 text-[11px] text-ls-red font-bold">
            <Flame className="w-3.5 h-3.5" />
            L.S Video Review Available
          </div>
        )}
      </div>

      {/* ── FOOTER ── */}
      <div className="p-4 pt-0 flex items-center gap-2">
        <Link href={`/marketplace/${vehicle.id}`}
          className="flex-1 py-2.5 px-3 rounded-xl btn-revio text-white font-bold text-xs flex items-center justify-center gap-1.5">
          View Details <ArrowUpRight className="w-4 h-4" />
        </Link>
        {onCompareAdd && (
          <button onClick={() => onCompareAdd(vehicle.id)}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              isInCompare
                ? "bg-revio-orange/10 border-revio-orange text-revio-orange"
                : "bg-surface-overlay border-surface-border text-slate-400 hover:border-revio-orange/50 hover:text-revio-orange"
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
