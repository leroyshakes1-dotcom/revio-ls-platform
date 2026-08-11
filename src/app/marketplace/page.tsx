"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Search, SlidersHorizontal, ShieldCheck, Filter, RotateCcw } from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicles } from "@/lib/data";
import VehicleCard from "@/components/marketplace/VehicleCard";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import { formatCurrency } from "@/lib/utils";

export default function MarketplacePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMake, setSelectedMake] = useState("all");

  useEffect(() => {
    getVehicles().then((data) => {
      if (data && data.length > 0) setVehicles(data as Vehicle[]);
    }).catch(() => { /* keep mock data */ });
  }, []);
  const [selectedBadge, setSelectedBadge] = useState("all");
  const [selectedBody, setSelectedBody] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [maxPrice, setMaxPrice] = useState(10000000);
  const [minDealScore, setMinDealScore] = useState(0);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedFuel, setSelectedFuel] = useState("all");
  const [selectedTransmission, setSelectedTransmission] = useState("all");
  const [sortBy, setSortBy] = useState("deal_score_desc");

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

      const matchSearch =
        !searchTerm ||
        title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        model.toLowerCase().includes(searchTerm.toLowerCase());

      const matchMake = selectedMake === "all" || make.toLowerCase() === selectedMake.toLowerCase();
      const matchBadge = selectedBadge === "all" || conditionBadge.toLowerCase() === selectedBadge.toLowerCase();
      const matchBody = selectedBody === "all" || bodyType.toLowerCase() === selectedBody.toLowerCase();
      const matchLocation = selectedLocation === "all" || location.toLowerCase() === selectedLocation.toLowerCase();
      const matchPrice = price === 0 || price <= maxPrice;
      const matchScore = dealScore >= minDealScore;
      const matchYear = selectedYear === "all" || year === selectedYear;
      const matchFuel = selectedFuel === "all" || fuelType.toLowerCase() === selectedFuel.toLowerCase();
      const matchTransmission = selectedTransmission === "all" || transmission.toLowerCase().includes(selectedTransmission.toLowerCase());

      return matchSearch && matchMake && matchBadge && matchBody && matchLocation && matchPrice && matchScore && matchYear && matchFuel && matchTransmission;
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
  }, [vehicles, searchTerm, selectedMake, selectedBadge, selectedBody, selectedLocation, maxPrice, minDealScore, selectedYear, selectedFuel, selectedTransmission, sortBy]);

  const resetFilters = () => {
    setSearchTerm("");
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-orange-950/30 border border-orange-500/30 shadow-2xl relative overflow-hidden space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-orange-400" />
          <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
            Revio Automotive Marketplace
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          CERTIFIED PRE-OWNED VEHICLES IN NAMIBIA
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
          Browse verified vehicles backed by Revio 150-point diagnostic reports, official Platinum, Gold, and Silver condition badges, and transparent market Deal Scores.
        </p>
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
              className="text-[11px] font-semibold text-zinc-400 hover:text-orange-400 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Keyword Search</label>
            <div className="flex items-center bg-dark-900 border border-zinc-700 rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-zinc-500 mr-2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Make, model, or keywords..."
                className="bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none w-full"
              />
            </div>
          </div>

          {/* Condition Badge Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Revio Condition Class</label>
            <select
              value={selectedBadge}
              onChange={(e) => setSelectedBadge(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Condition Badges</option>
              <option value="Platinum">Platinum Certified (Mint)</option>
              <option value="Gold">Gold Condition (Excellent)</option>
              <option value="Silver">Silver Condition (Sound)</option>
            </select>
          </div>

          {/* Manufacturer Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Manufacturer</label>
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Makes</option>
              <option value="Porsche">Porsche</option>
              <option value="Toyota">Toyota</option>
              <option value="Ford">Ford</option>
              <option value="BMW">BMW</option>
              <option value="Volkswagen">Volkswagen</option>
              <option value="Isuzu">Isuzu</option>
            </select>
          </div>

          {/* Body Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Body Style</label>
            <select
              value={selectedBody}
              onChange={(e) => setSelectedBody(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Body Styles</option>
              <option value="SUV">SUV</option>
              <option value="Bakkie / Pickup">Bakkie / Pickup</option>
              <option value="Coupe">Coupe / Supercar</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
            </select>
          </div>

          {/* Year */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Years</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
            </select>
          </div>

          {/* Fuel Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Fuel Type</label>
            <select
              value={selectedFuel}
              onChange={(e) => setSelectedFuel(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Fuel Types</option>
              <option value="petrol">Petrol</option>
              <option value="diesel">Diesel</option>
              <option value="hybrid">Hybrid</option>
              <option value="electric">Electric</option>
            </select>
          </div>

          {/* Transmission */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Transmission</label>
            <select
              value={selectedTransmission}
              onChange={(e) => setSelectedTransmission(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Transmissions</option>
              <option value="automatic">Automatic</option>
              <option value="manual">Manual</option>
            </select>
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Namibian Location</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-surface-card border border-surface-border text-white font-semibold text-xs p-2.5 rounded-xl outline-none focus:ring-1 focus:ring-revio-orange"
            >
              <option value="all">All Locations</option>
              <option value="Windhoek">Windhoek</option>
              <option value="Swakopmund">Swakopmund</option>
              <option value="Walvis Bay">Walvis Bay</option>
              <option value="Ondangwa">Ondangwa</option>
            </select>
          </div>

          {/* Max Price Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-zinc-300">Max Price</span>
              <span className="text-orange-400">{formatCurrency(maxPrice)}</span>
            </div>
            <input
              type="range"
              min="500000"
              max="10000000"
              step="250000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          {/* Min Deal Score */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-zinc-300">Min Deal Score</span>
              <span className="text-emerald-400">{minDealScore}+ / 10</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={minDealScore}
              onChange={(e) => setMinDealScore(Number(e.target.value))}
              className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>

        {/* Listings Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
            <span>Showing <strong className="text-white font-bold">{filteredVehicles.length}</strong> vehicles matching criteria</span>
            <div className="flex items-center gap-2">
              <span className="font-bold">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-dark-900 border border-zinc-700 text-white font-semibold p-1.5 rounded-lg outline-none"
              >
                <option value="deal_score_desc">Highest Deal Score</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="year_desc">Year: Newest First</option>
              </select>
            </div>
          </div>

          {filteredVehicles.length === 0 ? (
            <div className="p-12 text-center bg-dark-800/60 rounded-3xl border border-zinc-800 space-y-4">
              <Filter className="w-12 h-12 text-zinc-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No vehicles found matching criteria</h3>
              <p className="text-xs text-zinc-400">Try adjusting your price range or filter selections.</p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-orange-500 text-white font-bold text-xs shadow-ambient-glow"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
