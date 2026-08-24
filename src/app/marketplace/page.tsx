"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ShieldCheck, Filter, RotateCcw, Building2, User } from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import { formatCurrency } from "@/lib/utils";

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || searchParams.get("q") || "");
  const [selectedSellerType, setSelectedSellerType] = useState<"all" | "dealer" | "private">(
    (searchParams.get("type") === "dealer" || searchParams.get("seller") === "dealer") ? "dealer" :
    (searchParams.get("type") === "private" || searchParams.get("seller") === "private") ? "private" : "all"
  );
  const [selectedMake, setSelectedMake] = useState(searchParams.get("make") || "all");
  const [selectedBadge, setSelectedBadge] = useState("all");
  const [selectedBody, setSelectedBody] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [maxPrice, setMaxPrice] = useState(10000000);
  const [minDealScore, setMinDealScore] = useState(0);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedFuel, setSelectedFuel] = useState("all");
  const [selectedTransmission, setSelectedTransmission] = useState("all");
  const [sortBy, setSortBy] = useState("deal_score_desc");

  useEffect(() => {
    getVehicles().then((data) => {
      if (data && data.length > 0) setVehicles(data as Vehicle[]);
    }).catch(() => { /* keep mock data */ });
  }, []);

  // Sync URL search params if changed externally
  useEffect(() => {
    const s = searchParams.get("search") || searchParams.get("q");
    if (s !== null && s !== searchTerm) setSearchTerm(s);

    const t = searchParams.get("type") || searchParams.get("seller");
    if (t === "dealer") setSelectedSellerType("dealer");
    else if (t === "private") setSelectedSellerType("private");

    const m = searchParams.get("make");
    if (m && m !== selectedMake) setSelectedMake(m);
  }, [searchParams]);

  // Dynamic unique makes from inventory
  const availableMakes = useMemo(() => {
    const makes = Array.from(new Set(vehicles.map((v) => v.make).filter(Boolean))).sort();
    return makes;
  }, [vehicles]);

  const dealerCount = useMemo(() => {
    return vehicles.filter((v: any) => {
      const s = String(v.sellerType || v.seller_type || "").toLowerCase();
      return s.includes("dealer") || s.includes("indongo") || s.includes("pupkewitz") || s.includes("m&z");
    }).length;
  }, [vehicles]);

  const privateCount = useMemo(() => {
    return vehicles.filter((v: any) => {
      const s = String(v.sellerType || v.seller_type || "").toLowerCase();
      return s.includes("private");
    }).length;
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((v: any) => {
      const title = String(v.title || `${v.year || ""} ${v.make || ""} ${v.model || ""}`);
      const make = String(v.make || "");
      const model = String(v.model || "");
      const price = Number(v.price ?? v.price_nad ?? 0);
      const dealScore = Number(v.dealScore ?? v.deal_score ?? 9);
      const conditionBadge = String(v.conditionBadge || v.condition_tier || "Platinum");
      const bodyType = String(v.bodyType || v.body_type || "SUV");
      const location = String(v.location || v.location_city || "Windhoek");
      const year = String(v.year || "");
      const fuelType = String(v.fuelType || v.fuel_type || "Diesel");
      const transmission = String(v.transmission || v.gearbox || "Automatic");
      const sellerType = String(v.sellerType || v.seller_type || "Certified Dealer").toLowerCase();

      // Search match
      const matchSearch =
        !searchTerm ||
        title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.toLowerCase().includes(searchTerm.toLowerCase());

      // Seller type toggle match
      const matchSeller =
        selectedSellerType === "all" ||
        (selectedSellerType === "dealer" && (sellerType.includes("dealer") || sellerType.includes("verified"))) ||
        (selectedSellerType === "private" && sellerType.includes("private"));

      const matchMake = selectedMake === "all" || make.toLowerCase() === selectedMake.toLowerCase();
      const matchBadge = selectedBadge === "all" || conditionBadge.toLowerCase() === selectedBadge.toLowerCase();
      const matchBody = selectedBody === "all" || bodyType.toLowerCase().includes(selectedBody.toLowerCase());
      const matchLocation = selectedLocation === "all" || location.toLowerCase() === selectedLocation.toLowerCase();
      const matchPrice = price === 0 || price <= maxPrice;
      const matchScore = dealScore >= minDealScore;
      const matchYear = selectedYear === "all" || year === selectedYear;
      const matchFuel = selectedFuel === "all" || fuelType.toLowerCase().includes(selectedFuel.toLowerCase());
      const matchTransmission = selectedTransmission === "all" || transmission.toLowerCase().includes(selectedTransmission.toLowerCase());

      return matchSearch && matchSeller && matchMake && matchBadge && matchBody && matchLocation && matchPrice && matchScore && matchYear && matchFuel && matchTransmission;
    });

    // Sorting
    result.sort((a: any, b: any) => {
      const priceA = Number(a.price ?? a.price_nad ?? 0);
      const priceB = Number(b.price ?? b.price_nad ?? 0);
      const yearA = Number(a.year ?? 0);
      const yearB = Number(b.year ?? 0);
      const scoreA = Number(a.dealScore ?? a.deal_score ?? 0);
      const scoreB = Number(b.dealScore ?? b.deal_score ?? 0);

      switch (sortBy) {
        case "price_asc":
          return priceA - priceB;
        case "price_desc":
          return priceB - priceA;
        case "year_desc":
          return yearB - yearA;
        case "deal_score_desc":
        default:
          return scoreB - scoreA;
      }
    });

    return result;
  }, [vehicles, searchTerm, selectedSellerType, selectedMake, selectedBadge, selectedBody, selectedLocation, maxPrice, minDealScore, selectedYear, selectedFuel, selectedTransmission, sortBy]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedSellerType("all");
    setSelectedMake("all");
    setSelectedBadge("all");
    setSelectedBody("all");
    setSelectedLocation("all");
    setMaxPrice(10000000);
    setMinDealScore(0);
    setSelectedYear("all");
    setSelectedFuel("all");
    setSelectedTransmission("all");
    setSortBy("deal_score_desc");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left font-sans">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-orange-950/30 border border-orange-500/30 shadow-2xl relative overflow-hidden space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-orange-400" />
          <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
            Revio Automotive Marketplace
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          CERTIFIED PRE-OWNED & NEW VEHICLES IN NAMIBIA
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Browse verified vehicles backed by Revio 150-point diagnostic reports, official Platinum, Gold, and Silver condition badges, and transparent market Deal Scores.
        </p>

        {/* 3-Way Segmented Control: All / Dealership / Private */}
        <div className="pt-4 flex items-center gap-2 flex-wrap border-t border-zinc-700/60">
          <button
            onClick={() => setSelectedSellerType("all")}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
              selectedSellerType === "all"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-[#2E3440] text-zinc-400 hover:text-white border border-[#4C566A]"
            }`}
          >
            All Inventory ({vehicles.length})
          </button>
          <button
            onClick={() => setSelectedSellerType("dealer")}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedSellerType === "dealer"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-[#2E3440] text-zinc-400 hover:text-white border border-[#4C566A]"
            }`}
          >
            <Building2 className="w-4 h-4" /> Dealership Verified ({dealerCount})
          </button>
          <button
            onClick={() => setSelectedSellerType("private")}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedSellerType === "private"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-[#2E3440] text-zinc-400 hover:text-white border border-[#4C566A]"
            }`}
          >
            <User className="w-4 h-4" /> Private Sellers ({privateCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 bg-dark-800/90 border border-zinc-800 p-5 rounded-2xl space-y-6 shadow-xl sticky top-24">
          <div className="flex items-center justify-between border-b border-zinc-700/60 pb-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-orange-400" /> Filter Inventory
            </h3>
            <button
              onClick={resetFilters}
              className="text-[11px] font-semibold text-zinc-400 hover:text-orange-400 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Keyword Search</label>
            <div className="flex items-center bg-[#2E3440] border border-[#4C566A] rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-zinc-500 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Make, model, or keywords..."
                className="bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none w-full font-medium"
              />
            </div>
          </div>

          {/* Manufacturer Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Manufacturer</label>
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full bg-[#2E3440] border border-[#4C566A] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-revio-orange"
            >
              <option value="all">All Makes</option>
              {availableMakes.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Condition Badge Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Revio Condition Class</label>
            <select
              value={selectedBadge}
              onChange={(e) => setSelectedBadge(e.target.value)}
              className="w-full bg-[#2E3440] border border-[#4C566A] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-revio-orange"
            >
              <option value="all">All Condition Badges</option>
              <option value="Platinum">Platinum Certified (Mint)</option>
              <option value="Gold">Gold Condition (Excellent)</option>
              <option value="Silver">Silver Condition (Sound)</option>
            </select>
          </div>

          {/* Body Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Body Style</label>
            <select
              value={selectedBody}
              onChange={(e) => setSelectedBody(e.target.value)}
              className="w-full bg-[#2E3440] border border-[#4C566A] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-revio-orange"
            >
              <option value="all">All Body Styles</option>
              <option value="Bakkie">Bakkie / Double Cab</option>
              <option value="SUV">SUV / Crossover</option>
              <option value="Coupe">Coupe / Supercar</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
            </select>
          </div>

          {/* Max Price Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300">Max Price</span>
              <span className="font-mono text-orange-400 font-bold">{formatCurrency(maxPrice)}</span>
            </div>
            <input
              type="range"
              min="100000"
              max="5000000"
              step="50000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase font-heading text-zinc-300">Location in Namibia</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-revio-orange"
            >
              <option value="all">All Namibian Towns</option>
              <option value="Windhoek">Windhoek</option>
              <option value="Swakopmund">Swakopmund</option>
              <option value="Walvis Bay">Walvis Bay</option>
              <option value="Ondangwa">Ondangwa</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase font-heading text-zinc-300">Sort Listings</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:border-revio-orange"
            >
              <option value="deal_score_desc">Highest Deal Score (Best Value)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="year_desc">Newest Year First</option>
            </select>
          </div>
        </div>

        {/* Main Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-zinc-400">
              Showing <span className="text-white font-tabular font-black">{filteredVehicles.length}</span> verified vehicles
            </p>
            {searchTerm && (
              <span className="text-xs text-revio-orange bg-revio-orange/10 px-3 py-1 rounded-full border border-revio-orange/30 font-bold font-heading uppercase">
                Filtering: &quot;{searchTerm}&quot;
              </span>
            )}
          </div>

          {filteredVehicles.length === 0 ? (
            <div className="p-12 text-center bg-[#1E2530] rounded-3xl border border-dashed border-zinc-700 space-y-4">
              <p className="text-base font-black text-white font-heading uppercase">No vehicles found matching your criteria</p>
              <p className="text-xs text-zinc-400">Try adjusting your filters or resetting search terms.</p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 btn-revio text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow cursor-pointer transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-white font-bold">Loading Revio Marketplace...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
