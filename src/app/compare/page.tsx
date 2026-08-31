"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { GitCompare, X, Plus, ShieldCheck, Flame, ArrowRight, CheckCircle2, Search } from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";

export default function VehicleComparisonPage() {
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getVehicles().then((d) => {
      if (d && d.length > 0) {
        setAllVehicles(d as unknown as Vehicle[]);
        const available = d.map((v) => v.id);
        setSelectedIds(available.slice(0, 3));
      }
    }).catch(() => {
      setSelectedIds(MOCK_VEHICLES.slice(0, 3).map((v) => v.id));
    });
  }, []);

  const removeVehicle = (id: string) => {
    setSelectedIds(selectedIds.filter((item) => item !== id));
  };

  const addVehicle = (id: string) => {
    if (selectedIds.length < 4 && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
      setPickerOpen(false);
      setSearchQuery("");
    }
  };

  const selectedVehicles = selectedIds
    .map((id) => allVehicles.find((v) => v.id === id))
    .filter(Boolean) as Vehicle[];

  const filteredPickerVehicles = allVehicles.filter((v) => {
    if (selectedIds.includes(v.id)) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.title?.toLowerCase().includes(q) ||
      v.make?.toLowerCase().includes(q) ||
      v.model?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left font-sans">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#1E2530] via-[#1E2530] to-[#12161F] border border-revio-orange/30 shadow-2xl space-y-2">
        <div className="flex items-center gap-2 text-revio-orange font-bold text-xs uppercase tracking-wider font-heading">
          <GitCompare className="w-5 h-5" /> 4-Way Real Inventory Comparison Matrix
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white font-heading tracking-wide">
          LIVE VEHICLE SPEC & VALUE COMPARISON
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
          Compare up to 4 real vehicles currently listed in the Revio Marketplace and reviewed by L.S Performance across pricing (N$), Deal Score, condition tiers, and engine power.
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#12161F] border border-[#2D3748] rounded-2xl">
        <div className="text-xs text-zinc-300 font-medium">
          Currently comparing <strong className="text-white font-tabular">{selectedVehicles.length}</strong> of 4 maximum vehicles.
        </div>
        {selectedVehicles.length < 4 && (
          <button
            onClick={() => setPickerOpen(true)}
            className="px-4 py-2.5 rounded-xl btn-revio text-white font-black font-heading uppercase text-xs flex items-center justify-center gap-2 cursor-pointer shadow-ambient-glow"
          >
            <Plus className="w-4 h-4" /> Add Vehicle from Marketplace
          </button>
        )}
      </div>

      {/* Comparison Table or Empty State */}
      {selectedVehicles.length === 0 ? (
        <div className="p-12 text-center bg-[#12161F] border border-[#2D3748] rounded-3xl space-y-4">
          <GitCompare className="w-12 h-12 text-zinc-600 mx-auto" />
          <h3 className="text-lg font-bold text-white font-heading">No Vehicles Selected for Comparison</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Choose up to 4 vehicles from the active Namibian inventory to compare their specifications and Deal Scores side-by-side.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setPickerOpen(true)}
              className="px-5 py-2.5 rounded-xl btn-revio text-white font-bold text-xs shadow-ambient-glow"
            >
              Add Vehicle
            </button>
            <button
              onClick={() => setSelectedIds(allVehicles.slice(0, 3).map(v => v.id))}
              className="px-5 py-2.5 rounded-xl bg-[#1E2530] border border-[#2D3748] text-zinc-300 hover:text-white font-bold text-xs"
            >
              Load Recommended Cars
            </button>
          </div>
        </div>
      ) : (
      <div className="overflow-x-auto border border-[#2D3748] rounded-3xl bg-[#12161F] shadow-2xl scrollbar-thin">
        <table className="w-full text-xs text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-[#2D3748] bg-[#1A202C]">
              <th className="p-4 w-48 font-black text-zinc-400 uppercase text-[11px] font-heading">Parameter</th>
              {selectedVehicles.map((v) => (
                <th key={v.id} className="p-4 min-w-[240px] align-top">
                  <div className="relative space-y-2">
                    <button
                      onClick={() => removeVehicle(v.id)}
                      className="absolute -top-1 -right-1 p-1.5 bg-black/80 hover:bg-red-600 text-zinc-300 hover:text-white rounded-full cursor-pointer transition-colors shadow-md z-10"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#3A4556] bg-black">
                      <Image
                        src={v.heroImage || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=600"}
                        alt={v.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <h4 className="font-black text-white text-base font-heading line-clamp-1">{v.title}</h4>
                    <p className="text-xl font-black text-revio-orange font-tabular">{formatCurrency(v.price)}</p>
                    <Link
                      href={`/marketplace/${v.id}`}
                      className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-revio-orange font-bold font-heading uppercase"
                    >
                      View Full Listing <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </th>
              ))}
              {selectedVehicles.length < 4 && (
                <th className="p-4 min-w-[200px] align-middle text-center">
                  <button
                    onClick={() => setPickerOpen(true)}
                    className="w-full h-48 border-2 border-dashed border-[#3A4556] hover:border-revio-orange rounded-2xl flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-white transition-all cursor-pointer bg-[#1A202C]/40"
                  >
                    <Plus className="w-6 h-6 text-revio-orange" />
                    <span className="text-xs font-black uppercase font-heading">Add Vehicle</span>
                  </button>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2D3748]">
            <tr>
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Revio Condition Tier</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4">
                  <RevioConditionBadge condition={v.conditionBadge || "Platinum"} size="sm" />
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr className="bg-[#1A202C]/50">
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Revio Deal Score</td>
              {selectedVehicles.map((v) => {
                const score = Number(v.dealScore || v.deal_score || 9.0);
                const ratingLabel = score >= 9.0 ? "Exceptional" : score >= 7.5 ? "Great Value" : "Fair Market";
                const maxScore = Math.max(...selectedVehicles.map((sv) => Number(sv.dealScore || sv.deal_score || 0)));
                const isBest = score === maxScore && selectedVehicles.length > 1;
                return (
                  <td key={v.id} className="p-4">
                    <div className="flex flex-col gap-0.5">
                      <span className={`font-black text-xl font-tabular ${isBest ? "text-revio-orange" : "text-white"}`}>
                        {score.toFixed(1)}<span className="text-xs text-zinc-500 font-normal"> / 10</span>
                      </span>
                      <span className={`text-[10px] font-black uppercase font-heading ${isBest ? "text-revio-orange" : "text-zinc-400"}`}>
                        {isBest ? "★ " : ""}{ratingLabel}
                      </span>
                    </div>
                  </td>
                );
              })}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Seller Type</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white font-semibold">
                  {v.sellerType || "Certified Dealer"}
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr className="bg-[#1A202C]/50">
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Year & Mileage</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white font-tabular">
                  {v.year} • {formatNumber(v.mileage)} km
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Engine & Power</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-white font-tabular">
                  <span className="font-bold text-revio-orange">{v.horsepower || v.specs?.horsepower || 220} HP</span>
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr className="bg-[#1A202C]/50">
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Drivetrain & Gearbox</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.transmission || "Automatic"}
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr>
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">Location in Namibia</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4 text-zinc-300">
                  {v.location || "Windhoek"}
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>

            <tr className="bg-[#1A202C]/50">
              <td className="p-4 font-bold text-zinc-400 font-heading uppercase">L.S Video Review</td>
              {selectedVehicles.map((v) => (
                <td key={v.id} className="p-4">
                  {v.youtube_video_id ? (
                    <span className="px-2.5 py-1 rounded-full bg-ls-red/20 text-ls-red border border-ls-red/40 font-black text-[10px] inline-flex items-center gap-1 font-heading uppercase">
                      <Flame className="w-3 h-3 fill-current" /> YouTube Tested
                    </span>
                  ) : (
                    <span className="text-zinc-500 text-[11px]">Revio 150-Pt Report</span>
                  )}
                </td>
              ))}
              {selectedVehicles.length < 4 && <td />}
            </tr>
          </tbody>
        </table>
      </div>
      )}

      {/* Vehicle Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl bg-[#1A202C] border border-[#2D3748] rounded-3xl shadow-2xl p-6 relative space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#2D3748] pb-3">
              <h3 className="text-lg font-black text-white font-heading uppercase">
                Select Vehicle to Compare ({filteredPickerVehicles.length} available)
              </h3>
              <button
                onClick={() => setPickerOpen(false)}
                className="p-1 rounded-xl text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by make, model, or title..."
                className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
              />
            </div>

            {/* List */}
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {filteredPickerVehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => addVehicle(v.id)}
                  className="p-3 bg-[#12161F] hover:bg-[#242C3D] border border-[#2D3748] hover:border-revio-orange/60 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0">
                      <Image src={v.heroImage || ""} alt={v.title} fill unoptimized className="object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs font-heading line-clamp-1">{v.title}</h4>
                      <p className="text-[11px] text-zinc-400 font-tabular">
                        {v.year} • {formatNumber(v.mileage)} km • {v.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-black text-revio-orange font-tabular text-sm">{formatCurrency(v.price)}</p>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase">Add +</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
