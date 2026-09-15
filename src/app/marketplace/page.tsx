"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ShieldCheck, Filter, RotateCcw, Building2, User, Sparkles, Car } from "lucide-react";
import { Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import { formatCurrency } from "@/lib/utils";

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawCond = (searchParams.get("condition") || searchParams.get("type") || "").toLowerCase();
  const initialCond: "all" | "new" | "cpo" | "private" =
    rawCond === "new" ? "new" :
    rawCond === "private" ? "private" :
    (rawCond === "cpo" || rawCond === "dealer") ? "cpo" : "all";

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || searchParams.get("q") || "");
  const [selectedConditionType, setSelectedConditionType] = useState<"all" | "new" | "cpo" | "private">(initialCond);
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    getVehicles().then((data) => {
      if (data && data.length > 0) setVehicles(data as Vehicle[]);
      setLoadingVehicles(false);
    }).catch(() => { setLoadingVehicles(false); });
  }, []);

  // Sync URL search params if changed externally
  useEffect(() => {
    const s = searchParams.get("search") || searchParams.get("q");
    if (s !== null && s !== searchTerm) setSearchTerm(s);

    const condParam = (searchParams.get("condition") || searchParams.get("type") || "").toLowerCase();
    if (condParam === "new") setSelectedConditionType("new");
    else if (condParam === "private") setSelectedConditionType("private");
    else if (condParam === "cpo" || condParam === "dealer") setSelectedConditionType("cpo");

    const m = searchParams.get("make");
    if (m && m !== selectedMake) setSelectedMake(m);
  }, [searchParams]);

  // Dynamic unique makes from inventory
  const availableMakes = useMemo(() => {
    const makes = Array.from(new Set(vehicles.map((v) => v.make).filter(Boolean))).sort();
    return makes;
  }, [vehicles]);

  const brandNewCount = useMemo(() => {
    return vehicles.filter((v: any) => v.mileage === 0 || v.listingCategory === "new" || (v.year >= 2025 && v.mileage < 1000)).length;
  }, [vehicles]);

  const cpoCount = useMemo(() => {
    return vehicles.filter((v: any) => {
      const s = String(v.sellerType || v.seller_type || "").toLowerCase();
      const isNew = v.mileage === 0 || v.listingCategory === "new" || (v.year >= 2025 && v.mileage < 1000);
      // BUG-016 fix: use generic seller type check instead of hardcoded dealer names
      return !isNew && (s.includes("dealer") || s.includes("certified"));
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
      const isBrandNew = v.mileage === 0 || v.listingCategory === "new" || (v.year >= 2025 && v.mileage < 1000);
      const isPrivate = sellerType.includes("private");

      // Search match
      const matchSearch =
        !searchTerm ||
        title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.toLowerCase().includes(searchTerm.toLowerCase());

      // Condition Type match
      const matchCondition =
        selectedConditionType === "all" ||
        (selectedConditionType === "new" && isBrandNew) ||
        (selectedConditionType === "cpo" && !isBrandNew && !isPrivate) ||
        (selectedConditionType === "private" && isPrivate);

      const matchMake = selectedMake === "all" || make.toLowerCase() === selectedMake.toLowerCase();
      const matchBadge = selectedBadge === "all" || conditionBadge.toLowerCase() === selectedBadge.toLowerCase();
      const matchBody = selectedBody === "all" || bodyType.toLowerCase().includes(selectedBody.toLowerCase());
      const matchLocation = selectedLocation === "all" || location.toLowerCase() === selectedLocation.toLowerCase();
      // BUG-007 fix: price=0 no longer bypasses filter — treat 0 as "no price" but still filter
      const matchPrice = price <= maxPrice;
      const matchScore = dealScore >= minDealScore;
      const matchYear = selectedYear === "all" || year === selectedYear;
      const matchFuel = selectedFuel === "all" || fuelType.toLowerCase().includes(selectedFuel.toLowerCase());
      const matchTransmission = selectedTransmission === "all" || transmission.toLowerCase().includes(selectedTransmission.toLowerCase());

      return matchSearch && matchCondition && matchMake && matchBadge && matchBody && matchLocation && matchPrice && matchScore && matchYear && matchFuel && matchTransmission;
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
        case "year_asc":
          return yearA - yearB;
        case "mileage_asc": {
          const mA = Number(a.mileage ?? a.mileage_km ?? 0);
          const mB = Number(b.mileage ?? b.mileage_km ?? 0);
          return mA - mB;
        }
        case "deal_score_desc":
        default:
          return scoreB - scoreA;
      }
    });

    return result;
  }, [vehicles, searchTerm, selectedConditionType, selectedMake, selectedBadge, selectedBody, selectedLocation, maxPrice, minDealScore, selectedYear, selectedFuel, selectedTransmission, sortBy]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedConditionType("all");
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
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#1E2530] via-[#1E2530] to-orange-950/30 border border-orange-500/30 shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-revio-orange" />
          <span className="text-xs font-black text-revio-orange font-heading uppercase tracking-wider">
            Revio Certified Automotive Marketplace
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white font-heading tracking-wide">
          BRAND NEW & CERTIFIED PRE-OWNED IN NAMIBIA
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed font-normal">
          Every vehicle is backed by an authentic Revio 150-point diagnostic inspection, transparent Deal Score, and Platinum / Gold / Silver condition tiers.
        </p>

        {/* 4-Way Segmented Control: All / Brand New / Certified Pre-Owned / Private Certified */}
        <div className="pt-4 flex items-center gap-2.5 flex-wrap border-t border-zinc-700/60 font-heading uppercase">
          <button
            onClick={() => setSelectedConditionType("all")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
              selectedConditionType === "all"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-[#12161F] text-zinc-400 hover:text-white border border-[#2D3748]"
            }`}
          >
            All Vehicles ({vehicles.length})
          </button>
          <button
            onClick={() => setSelectedConditionType("new")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedConditionType === "new"
                ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-zinc-950 font-black shadow-gold"
                : "bg-[#12161F] text-zinc-400 hover:text-white border border-[#2D3748]"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" /> Brand New ({brandNewCount})
          </button>
          <button
            onClick={() => setSelectedConditionType("cpo")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedConditionType === "cpo"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-[#12161F] text-zinc-400 hover:text-white border border-[#2D3748]"
            }`}
          >
            <Building2 className="w-4 h-4" /> Certified Pre-Owned ({cpoCount})
          </button>
          <button
            onClick={() => setSelectedConditionType("private")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedConditionType === "private"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-glow-orange"
                : "bg-[#12161F] text-zinc-400 hover:text-white border border-[#2D3748]"
            }`}
          >
            <User className="w-4 h-4" /> Private Certified ({privateCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 bg-[#1E2530] border border-[#2D3748] p-5 sm:p-6 rounded-3xl space-y-4 sm:space-y-6 shadow-xl sticky top-24">
          <div className="flex items-center justify-between border-b border-[#2D3748] pb-3">
            <button
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:pointer-events-none font-black text-sm text-white font-heading uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-revio-orange" />
              <span>Filter Inventory</span>
              <span className="lg:hidden text-[10px] text-revio-orange bg-revio-orange/15 border border-revio-orange/30 px-2 py-0.5 rounded-full font-bold">
                {mobileFiltersOpen ? "Hide ▲" : "Filter ▼"}
              </span>
            </button>
            <button
              onClick={resetFilters}
              className="text-[11px] font-bold text-zinc-400 hover:text-revio-orange flex items-center gap-1 cursor-pointer font-heading uppercase"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className={`space-y-4 sm:space-y-6 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}>
            {/* Search Box */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Keyword Search</label>
              <div className="flex items-center bg-[#12161F] border border-[#2D3748] rounded-xl px-3 py-2.5">
                <Search className="w-4 h-4 text-zinc-500 mr-2 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Make, model, or keywords..."
                  className="bg-transparent text-base sm:text-xs text-white placeholder-zinc-500 focus:outline-none w-full font-medium"
                />
              </div>
            </div>

            {/* Vehicle Condition Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Condition & Type</label>
              <select
                value={selectedConditionType}
                onChange={(e: any) => setSelectedConditionType(e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
              >
                <option value="all">All Vehicles (Brand New & Pre-Owned)</option>
                <option value="new">Brand New Only (0 km)</option>
                <option value="cpo">Certified Pre-Owned (Dealer)</option>
                <option value="private">Private Certified Pre-Owned</option>
              </select>
            </div>

            {/* Manufacturer Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Manufacturer</label>
              <select
                value={selectedMake}
                onChange={(e) => setSelectedMake(e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
              >
                <option value="all">All Makes</option>
                {availableMakes.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Condition Badge Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Revio Condition Tier</label>
              <select
                value={selectedBadge}
                onChange={(e) => setSelectedBadge(e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
              >
                <option value="all">All Condition Badges</option>
                <option value="Platinum">Platinum Certified (Mint)</option>
                <option value="Gold">Gold Condition (Excellent)</option>
                <option value="Silver">Silver Condition (Sound)</option>
              </select>
            </div>

            {/* Body Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Body Style</label>
              <select
                value={selectedBody}
                onChange={(e) => setSelectedBody(e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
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
                <span className="font-black uppercase font-heading text-zinc-300">Max Budget</span>
                <span className="font-tabular text-revio-orange font-black">{formatCurrency(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="100000"
                max="10000000"
                step="100000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-revio-orange cursor-pointer"
              />
            </div>

            {/* Min Deal Score Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-black uppercase font-heading text-zinc-300">Min Deal Score</span>
                <span className="font-tabular text-emerald-400 font-black">{minDealScore > 0 ? `${minDealScore.toFixed(1)} / 10` : "Any Score"}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minDealScore}
                onChange={(e) => setMinDealScore(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase font-heading text-zinc-300">Location in Namibia</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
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
                className="w-full bg-[#12161F] border border-[#2D3748] text-white font-semibold text-base sm:text-xs p-3 sm:p-2.5 rounded-xl outline-none focus:border-revio-orange"
              >
                <option value="deal_score_desc">Highest Deal Score (Best Value)</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="mileage_asc">Lowest Mileage First</option>
                <option value="year_desc">Newest Year First</option>
                <option value="year_asc">Oldest Year First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Grid: Spacious 2-column cards */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-zinc-400">
              {loadingVehicles ? "Loading" : "Showing"} <span className="text-white font-tabular font-black">{loadingVehicles ? "..." : filteredVehicles.length}</span> verified vehicles
            </p>
            {searchTerm && (
              <span className="text-xs text-revio-orange bg-revio-orange/10 px-3 py-1 rounded-full border border-revio-orange/30 font-bold font-heading uppercase">
                Filtering: &quot;{searchTerm}&quot;
              </span>
            )}
          </div>

          {loadingVehicles ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {[1, 2, 3, 4].map((i) => (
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
          ) : filteredVehicles.length === 0 ? (
            <div className="p-12 text-center bg-[#1E2530] rounded-3xl border border-dashed border-zinc-700 space-y-4">
              <Car className="w-10 h-10 text-revio-orange/40 mx-auto" />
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
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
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
