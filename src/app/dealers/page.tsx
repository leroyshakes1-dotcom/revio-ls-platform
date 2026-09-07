"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, MapPin, Phone, Mail, Car, ArrowRight, Building2, Search } from "lucide-react";
import { getDealers, getVehicles } from "@/lib/data";

export default function DealersDirectoryPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [d, v] = await Promise.all([getDealers(), getVehicles()]);
      setDealers(Array.isArray(d) ? d : []);
      setVehicles(Array.isArray(v) ? v : []);
      setLoading(false);
    }
    load();
  }, []);

  const cities = ["all", ...Array.from(new Set(dealers.map((d) => d.city || "Windhoek").filter(Boolean)))];

  const filteredDealers = dealers.filter((d) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      d.company_name?.toLowerCase().includes(q) ||
      d.city?.toLowerCase().includes(q) ||
      d.contact_name?.toLowerCase().includes(q);

    const matchesCity = selectedCity === "all" || (d.city || "Windhoek").toLowerCase() === selectedCity.toLowerCase();
    return matchesSearch && matchesCity;
  });

  const getDealerVehicleCount = (dealer: any) => {
    return vehicles.filter(
      (v) =>
        v.dealer_id === dealer.id ||
        v.dealership?.toLowerCase().includes(dealer.company_name.toLowerCase()) ||
        dealer.company_name.toLowerCase().includes((v.dealership || "").toLowerCase())
    ).length;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left font-sans">
      {/* Header Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#1E2530] via-[#1E2530] to-[#12161F] border border-[#3A4556] shadow-2xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-revio-orange/20 text-revio-orange border border-revio-orange/40 text-[10px] font-black uppercase font-heading tracking-wider flex items-center gap-1.5 shadow-glow-orange">
            <ShieldCheck className="w-4 h-4 text-revio-orange" /> Verified Franchise & Independent Partners
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white font-heading tracking-wide uppercase">
          Certified Dealership Network
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Explore officially verified automotive dealers across Namibia. All inventory listed by certified partners undergoes Revio 150-Point diagnostic verification.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between p-4 bg-[#1E2530] border border-[#3A4556] rounded-2xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search dealership name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#12161F] border border-[#2D3748] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-[10px] uppercase font-bold text-zinc-400 font-heading">City:</span>
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                selectedCity === city
                  ? "bg-revio-orange text-white shadow-glow-orange"
                  : "bg-[#12161F] border border-[#2D3748] text-zinc-400 hover:text-white"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Dealer Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400 font-bold">Loading Certified Dealerships...</p>
        </div>
      ) : filteredDealers.length === 0 ? (
        <div className="p-16 text-center bg-[#1E2530] border border-[#3A4556] rounded-3xl space-y-4">
          <Building2 className="w-12 h-12 text-zinc-600 mx-auto" />
          <h3 className="text-lg font-bold text-white font-heading">No Dealerships Found</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            No dealerships matched your current search filters. Try adjusting your query or city selection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDealers.map((dealer) => {
            const count = getDealerVehicleCount(dealer);
            return (
              <div
                key={dealer.id}
                className="group bg-[#1E2530] border border-[#3A4556] hover:border-revio-orange/60 rounded-3xl p-6 shadow-card hover:shadow-glow-orange transition-all duration-500 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange flex-shrink-0">
                      <Building2 className="w-7 h-7" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Certified Partner
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-white font-heading tracking-wide group-hover:text-revio-orange transition-colors">
                      {dealer.company_name}
                    </h3>
                    <p className="text-xs text-zinc-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-revio-orange" /> {dealer.city || "Windhoek"}, Namibia
                    </p>
                  </div>

                  <div className="p-3 bg-[#12161F] border border-[#2D3748] rounded-2xl flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Verified Active Inventory:</span>
                    <span className="font-black text-white font-tabular flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-revio-orange" /> {count} Vehicles
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#3A4556]">
                  <div className="flex items-center gap-2 text-xs">
                    {dealer.phone && (
                      <a
                        href={`tel:${dealer.phone}`}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#12161F] border border-[#2D3748] hover:border-revio-orange text-zinc-300 hover:text-white font-bold text-center flex items-center justify-center gap-1.5 transition-all text-[11px]"
                      >
                        <Phone className="w-3 h-3 text-revio-orange" /> Call
                      </a>
                    )}
                    {dealer.email && (
                      <a
                        href={`mailto:${dealer.email}`}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#12161F] border border-[#2D3748] hover:border-revio-orange text-zinc-300 hover:text-white font-bold text-center flex items-center justify-center gap-1.5 transition-all text-[11px]"
                      >
                        <Mail className="w-3 h-3 text-revio-orange" /> Email
                      </a>
                    )}
                  </div>

                  <Link
                    href={`/dealers/${dealer.slug || dealer.id}`}
                    className="w-full py-3 px-4 rounded-xl btn-revio text-white font-black text-xs uppercase font-heading tracking-wider flex items-center justify-center gap-2 shadow-ambient-glow transition-all"
                  >
                    View Storefront & Inventory <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
