"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { GitCompare, X, Plus, ShieldCheck, Flame, ArrowRight, CheckCircle2 } from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";

export default function VehicleComparisonPage() {
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "veh-glc-2026",
    "veh-m340i-2026",
    "veh-tasman-2026",
    "veh-1"
  ]);

  useEffect(() => {
    getVehicles().then((d) => {
      if (d && d.length > 0) {
        setAllVehicles(d as unknown as Vehicle[]);
        // If current selected IDs don't match loaded vehicles, pick first 4
        const available = d.map(v => v.id);
        const validSelected = selectedIds.filter(id => available.includes(id));
        if (validSelected.length < 2) {
          setSelectedIds(available.slice(0, 4));
        }
      }
    }).catch(() => { });
  }, []);

  const removeVehicle = (id: string) => {
    setSelectedIds(selectedIds.filter((item) => item !== id));
  };

  const addVehicle = (id: string) => {
    if (selectedIds.length < 4 && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedVehicles = selectedIds
    .map((id) => allVehicles.find((v) => v.id === id))
    .filter(Boolean) as Vehicle[];

  const availableVehicles = allVehicles.filter((v) => !selectedIds.includes(v.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left font-sans">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-cyan-950/30 border border-cyan-500/30 shadow-2xl space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
          <GitCompare className="w-5 h-5" /> 4-Way Vehicle Matrix Tool
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          REAL VEHICLE SPEC & PERFORMANCE COMPARISON
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
          Compare up to 4 real vehicles currently listed on the Revio Marketplace and reviewed by L.S Performance across pricing (N$), condition badges, horsepower, and telemetry.
        </p>
      </div>

      {/* Selector pills if under 4 cars */}
      {selectedVehicles.length < 4 && availableVehicles.length > 0 && (
        <div className="p-4 bg-dark-800 rounded-2xl border border-zinc-800 space-y-2">
          <span className="text-xs font-bold text-zinc-300">Add Vehicle from Inventory to Comparison:</span>
          <div className="flex flex-wrap gap-2">
            {availableVehicles.map((v) => (
              <button
                key={v.id}
                onClick={() => addVehicle(v.id)}
                className="px-3 py-1.5 rounded-xl bg-dark-900 border border-zinc-700 hover:border-cyan-400 text-xs font-semibold text-white flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                {v.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comparison Table */}
      <div className="overflow-x-auto border border-zinc-800 rounded-3xl bg-dark-800/90 shadow-2xl scrollbar-thin">
        <table className="w-full text-xs text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-zinc-700 bg-dark-900/80">
              <th className="p-4 w-48 font-bold text-zinc-400 uppercase text-[11px]">Parameter</th>
              {selectedVehicles.map((v) => (
                <th key={v.id} className="p-4 min-w-[220px] align-top">
                  <div className="relative space-y-2">
                    <button
                      onClick={() => removeVehicle(v.id)}
                      className="absolute -top-1 -right-1 p-1 bg-zinc-800 hover:bg-rose-900 text-zinc-400 hover:text-white rounded-full cursor-pointer transition-colors"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-zinc-700">
                      <Image src={v.heroImage || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=600"} alt={v.title} fill unoptimized className="object-cover" />
                    </div>
                    <h4 className="font-bold text-white text-sm line-clamp-1">{v.title}</h4>
                    <p className="text-sm font-black text-orange-400 font-mono">{formatCurrency(v.price)}</p>
                    <Link
                      href={`/marketplace/${v.id}`}
                      className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline font-bold"
                    >
                      View Full Listing <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            <tr>
              <td className="p-4 font-bold text-zinc-400">Revio Condition Class</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4">
                  <RevioConditionBadge condition={v.conditionBadge} size="sm" />
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Namibian Deal Score</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 font-black text-sm text-emerald-400 font-mono">
                  {v.dealScore || 9.5} / 10
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Seller Type</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white font-semibold">
                  {v.sellerType || "Certified Dealer"}
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Year & Mileage</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white font-mono">
                  {v.year} • {formatNumber(v.mileage)} km
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Engine & Power</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white">
                  <span className="font-bold text-orange-400 font-mono">{v.specs?.horsepower || 200} HP</span> / {v.specs?.torque || 400} Nm
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Drivetrain & Gearbox</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.specs?.drivetrain || "4x4"} • {v.transmission || "Automatic"}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Fuel & Consumption</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.fuelType || "Diesel"} ({v.specs?.fuelConsumption || "8.4 L/100km"})
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Location in Namibia</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.location || "Windhoek"}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">L.S Video Review</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4">
                  {v.youtube_video_id ? (
                    <span className="px-2.5 py-1 rounded-full bg-ls-red/15 text-ls-red border border-ls-red/30 font-bold text-[10px] inline-flex items-center gap-1">
                      <Flame className="w-3 h-3" /> YouTube Tested
                    </span>
                  ) : (
                    <span className="text-zinc-500 text-[11px]">Revio Verified</span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
