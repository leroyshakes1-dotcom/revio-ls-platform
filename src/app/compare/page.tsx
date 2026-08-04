"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { GitCompare, X, Plus, ShieldCheck, Flame, ArrowRight } from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";

export default function VehicleComparisonPage() {
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "porsche-911-gt3-2024",
    "toyota-land-cruiser-300-gr",
    "ford-ranger-raptor-3.0-v6",
    "bmw-m3-competition-xdirve-2023",
  ]);

  useEffect(() => {
    getVehicles().then((d) => {
      if (d && d.length > 0) setAllVehicles(d as unknown as Vehicle[]);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-cyan-950/30 border border-cyan-500/30 shadow-2xl space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
          <GitCompare className="w-5 h-5" /> 4-Way Vehicle Matrix Tool
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          SIDE-BY-SIDE VEHICLE COMPARISON
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
          Compare up to 4 vehicles simultaneously across pricing (N$), Revio Deal Scores, condition badges, engine horsepower, maintenance costs, and performance telemetry.
        </p>
      </div>

      {/* Selector pills if under 4 cars */}
      {selectedVehicles.length < 4 && availableVehicles.length > 0 && (
        <div className="p-4 bg-dark-800 rounded-2xl border border-zinc-800 space-y-2">
          <span className="text-xs font-bold text-zinc-300">Add Vehicle to Comparison:</span>
          <div className="flex flex-wrap gap-2">
            {availableVehicles.map((v) => (
              <button
                key={v.id}
                onClick={() => addVehicle(v.id)}
                className="px-3 py-1.5 rounded-xl bg-dark-900 border border-zinc-700 hover:border-cyan-400 text-xs font-semibold text-white flex items-center gap-1.5 transition-all"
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
                <th key={v.id} className="p-4 min-w-[200px] align-top">
                  <div className="relative space-y-2">
                    <button
                      onClick={() => removeVehicle(v.id)}
                      className="absolute -top-1 -right-1 p-1 bg-zinc-800 hover:bg-rose-900 text-zinc-400 hover:text-white rounded-full"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-zinc-700">
                      <Image src={v.heroImage} alt={v.title} fill className="object-cover" />
                    </div>
                    <h4 className="font-bold text-white text-sm line-clamp-1">{v.title}</h4>
                    <p className="text-sm font-black text-orange-400">{formatCurrency(v.price)}</p>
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
                <td key={v.id} className="p-4 font-black text-sm text-emerald-400">
                  {v.dealScore} / 100
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Engine & Power</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 space-y-0.5">
                  <p className="font-bold text-white">{v.engine}</p>
                  <p className="text-zinc-400 font-mono">{v.horsepower} HP / {v.torque} Nm</p>
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Transmission & Drivetrain</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 font-semibold text-zinc-200">
                  {v.transmission} ({v.drivetrain})
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Mileage & Year</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 font-mono text-zinc-300">
                  {v.year} • {formatNumber(v.mileage)} km
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/40">
              <td className="p-4 font-bold text-zinc-400">Fuel Economy</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 font-mono text-cyan-400 font-bold">
                  {v.fuelConsumption}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400">Location & Dealer</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.sellerName} ({v.location})
                </td>
              ))}
            </tr>

            <tr className="bg-dark-900/60">
              <td className="p-4 font-bold text-zinc-400">Action</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4">
                  <Link
                    href={`/marketplace/${v.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px] shadow-ambient-glow"
                  >
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
