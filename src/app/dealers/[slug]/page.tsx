"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MapPin, Phone, Mail, CheckCircle2, ShieldCheck, Car, ArrowLeft, ExternalLink } from "lucide-react";
import { getDealerBySlug, getVehicles } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";

export default function DealerProfilePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [dealer, setDealer] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const d = await getDealerBySlug(slug);
      setDealer(d);

      const allVehicles = await getVehicles();
      if (d) {
        setVehicles(
          allVehicles.filter(
            (v: any) =>
              v.dealer_id === d.id ||
              v.dealership?.toLowerCase().includes(d.company_name.toLowerCase()) ||
              d.company_name.toLowerCase().includes((v.dealership || "").toLowerCase())
          )
        );
      } else {
        setVehicles(allVehicles.slice(0, 3));
      }
      setLoading(false);
    }
    loadData();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-zinc-400 font-bold text-sm">Loading Verified Dealer Storefront...</p>
      </div>
    );
  }

  const dealerName = dealer?.company_name || "Indongo Toyota Windhoek";
  const city = dealer?.city || "Windhoek";
  const phone = dealer?.phone || "+264 81 684 3094";
  const email = dealer?.email || "revioautomotivecc@gmail.com";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left font-sans">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Vehicle Marketplace
      </Link>

      {/* Storefront Hero Header */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#3B4252] border border-[#4C566A] shadow-2xl space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange flex-shrink-0">
              <Car className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Revio Verified Dealership
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white">{dealerName}</h1>
              <p className="text-xs sm:text-sm text-zinc-300 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-revio-orange" /> {city}, Namibia
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href={`tel:${phone}`}
              className="px-5 py-3 rounded-xl bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs shadow-glow-orange flex items-center justify-center gap-2 transition-all"
            >
              <Phone className="w-4 h-4" /> Call Dealer: {phone}
            </a>
            <a
              href={`mailto:${email}`}
              className="px-5 py-3 rounded-xl bg-[#2E3440] hover:bg-[#434C5E] text-zinc-200 font-extrabold text-xs border border-[#4C566A] flex items-center justify-center gap-2 transition-all"
            >
              <Mail className="w-4 h-4" /> Email Storefront
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#4C566A] text-xs">
          <div className="p-3 rounded-xl bg-[#2E3440] border border-[#4C566A]">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Active Listings</span>
            <span className="text-lg font-black text-white font-mono">{vehicles.length} Vehicles</span>
          </div>
          <div className="p-3 rounded-xl bg-[#2E3440] border border-[#4C566A]">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Verification Standard</span>
            <span className="text-lg font-black text-emerald-400 font-mono">100% Certified</span>
          </div>
          <div className="p-3 rounded-xl bg-[#2E3440] border border-[#4C566A]">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Inspection Rating</span>
            <span className="text-lg font-black text-revio-orange font-mono">150-Point Audit</span>
          </div>
          <div className="p-3 rounded-xl bg-[#2E3440] border border-[#4C566A]">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Location Hub</span>
            <span className="text-lg font-black text-white font-mono">{city} CBD</span>
          </div>
        </div>
      </div>

      {/* Dealer Active Inventory Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#4C566A] pb-4">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-revio-orange" /> Storefront Inventory ({vehicles.length})
          </h2>
          <span className="text-xs text-zinc-400 font-semibold">Live Certified Listings</span>
        </div>

        {vehicles.length === 0 ? (
          <div className="py-16 text-center bg-[#3B4252] border border-[#4C566A] rounded-3xl p-8 space-y-3">
            <Car className="w-12 h-12 text-zinc-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No active listings under this dealership currently</h3>
            <p className="text-xs text-zinc-400">Browse all verified vehicles on the marketplace.</p>
            <Link
              href="/marketplace"
              className="inline-block px-5 py-2.5 bg-revio-orange text-white font-bold text-xs rounded-xl shadow-glow-orange"
            >
              Browse Full Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
