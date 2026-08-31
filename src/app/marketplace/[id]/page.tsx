"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Flame,
  MapPin,
  Phone,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Share2,
  Heart,
  Calculator,
  FileText,
  Check,
  MessageSquare,
  UserCheck,
  Zap,
  ExternalLink,
  Car
} from "lucide-react";
import { MOCK_VEHICLES, Vehicle } from "@/data/vehicles";
import { getVehicleById } from "@/lib/data";
import { notifyStaff } from "@/lib/notifications";
import { supabase } from "@/lib/supabase";
import { calculateDealScore } from "@/lib/dealScore";
import { formatCurrency, formatNumber } from "@/lib/utils";
import RevioConditionBadge from "@/components/marketplace/RevioConditionBadge";
import DealScoreGauge from "@/components/marketplace/DealScoreGauge";
import PhotoGallery360 from "@/components/marketplace/PhotoGallery360";
import InspectionReportTab from "@/components/marketplace/InspectionReportTab";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import { useCurrency } from "@/lib/currencyContext";

// --- Inline Fuel Cost Calculator (MVP feature — calculates actual fuel cost from vehicle specs) ---
function FuelCostCalculator({ fuelConsumptionStr, vehicleTitle }: { fuelConsumptionStr: string; vehicleTitle: string }) {
  const [monthlyKm, setMonthlyKm] = React.useState(1500);
  // Namibia fuel price per litre (petrol 95): approx N$25.50 in 2026
  const [fuelPricePerLitre, setFuelPricePerLitre] = React.useState(25.5);

  // Parse "6.2 L/100km" → 6.2
  const consumptionMatch = fuelConsumptionStr.match(/(\d+\.?\d*)/);
  const consumption = consumptionMatch ? parseFloat(consumptionMatch[1]) : 8.5;

  const monthlyLitres = (consumption / 100) * monthlyKm;
  const monthlyCost = Math.round(monthlyLitres * fuelPricePerLitre);
  const annualCost = monthlyCost * 12;

  return (
    <div className="bg-[#1E2530] border border-[#3A4556] rounded-3xl p-6 shadow-2xl space-y-5 font-sans text-left">
      <div className="border-b border-[#3A4556] pb-4">
        <h3 className="text-xl font-black text-white font-heading flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" /> Real Fuel Cost Calculator
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Based on the {vehicleTitle} rated fuel consumption of <strong className="text-amber-400">{fuelConsumptionStr}</strong>.
          Adjust for your actual driving distance and current Namibian fuel price.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-zinc-300 font-heading uppercase">Monthly Distance</span>
            <span className="font-black text-white font-tabular">{monthlyKm.toLocaleString()} km</span>
          </div>
          <input
            type="range" min="300" max="5000" step="100"
            value={monthlyKm}
            onChange={(e) => setMonthlyKm(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500">
            <span>300 km</span><span>5,000 km</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-zinc-300 font-heading uppercase">Fuel Price / Litre (NAD)</span>
            <span className="font-black text-white font-tabular">N$ {fuelPricePerLitre.toFixed(2)}</span>
          </div>
          <input
            type="range" min="18" max="35" step="0.5"
            value={fuelPricePerLitre}
            onChange={(e) => setFuelPricePerLitre(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500">
            <span>N$18</span><span>N$35</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 bg-[#12161F] rounded-2xl border border-[#2D3748]">
          <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Litres / Month</p>
          <p className="text-lg font-black text-amber-400 font-tabular mt-0.5">{monthlyLitres.toFixed(1)} L</p>
        </div>
        <div className="p-3 bg-[#12161F] rounded-2xl border border-amber-500/30">
          <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Monthly Fuel Cost</p>
          <p className="text-lg font-black text-amber-400 font-tabular mt-0.5">{formatCurrency(monthlyCost)}</p>
        </div>
        <div className="p-3 bg-[#12161F] rounded-2xl border border-[#2D3748]">
          <p className="text-[10px] text-zinc-400 uppercase font-bold font-heading">Annual Fuel Cost</p>
          <p className="text-lg font-black text-white font-tabular mt-0.5">{formatCurrency(annualCost)}</p>
        </div>
      </div>
      <p className="text-[10px] text-zinc-500 text-center">
        ⚠️ Estimate based on manufacturer rated consumption. Real-world figures vary by driving style, terrain, and load.
      </p>
    </div>
  );
}
// --- End FuelCostCalculator ---

export default function VehicleDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [vehicle, setVehicle] = useState<Vehicle | null>(null); // BUG-004: null until loaded
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "inspection" | "finance">("overview");
  const { selectedCurrency, formatConverted } = useCurrency();
  const [testDriveModalOpen, setTestDriveModalOpen] = useState(false);
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [testDriveBooked, setTestDriveBooked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [tdName, setTdName] = useState("");
  const [tdPhone, setTdPhone] = useState("");
  const [tdDate, setTdDate] = useState("");

  useEffect(() => {
    if (id) {
      setLoading(true);
      setNotFound(false);
      getVehicleById(id).then((data) => {
        if (data) {
          setVehicle(data as unknown as Vehicle);
        } else {
          // BUG-004 fix: Check mock data as fallback, but if truly not found, flag it
          const found = MOCK_VEHICLES.find((v) => v.id === id);
          if (found) {
            setVehicle(found);
          } else {
            setNotFound(true); // Show 404-like state instead of wrong vehicle
          }
        }
        setLoading(false);
      }).catch(() => {
        const found = MOCK_VEHICLES.find((v) => v.id === id) || null;
        if (found) {
          setVehicle(found);
        } else {
          setNotFound(true);
        }
        setLoading(false);
      });

      // Check if vehicle is saved
      (async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data } = await supabase.from("saved_vehicles").select("id").eq("user_id", user.id).eq("vehicle_id", id).maybeSingle();
            if (data) setIsSaved(true);
          } else if (typeof window !== "undefined") {
            const raw = localStorage.getItem("revio_saved_vehicles");
            if (raw && JSON.parse(raw).includes(id)) setIsSaved(true);
          }
        } catch {}
      })();
    }
  }, [id]);

  // Show loading state
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400 font-bold">Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  // BUG-004 fix: Show proper not-found state instead of wrong vehicle
  if (notFound) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto">
          <Car className="w-8 h-8 text-zinc-500" />
        </div>
        <h1 className="text-3xl font-black text-white font-heading">Vehicle Not Found</h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto">
          This listing may have been sold, removed, or the link may be incorrect.
          Browse our current inventory below.
        </p>
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow"
        >
          <ArrowLeft className="w-4 h-4" /> Browse All Vehicles
        </Link>
      </div>
    );
  }

  const currentVehicle = vehicle || MOCK_VEHICLES[0];

  const dealResult = calculateDealScore({
    price: currentVehicle?.price || 895000,
    marketPrice: currentVehicle?.marketPrice || 940000,
    mileage: currentVehicle?.mileage || 12500,
    year: currentVehicle?.year || 2024,
    conditionClass: currentVehicle?.conditionBadge || "Platinum",
    serviceHistory: currentVehicle?.serviceHistory || "Full Dealership",
    owners: currentVehicle?.owners || 1,
    inspectionScore: currentVehicle?.inspectionScore || 95,
  });

  const handleTestDriveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await notifyStaff({
        type: "booking",
        customerName: tdName,
        phone: tdPhone,
        vehicleTitle: currentVehicle.title || "Vehicle",
        preferredDate: tdDate,
        location: currentVehicle.location || "Windhoek",
        notes: `VIP Test Drive Booking for ${currentVehicle.title || "Vehicle"} (${currentVehicle.id})`,
      });
      setTestDriveBooked(true);
      setTimeout(() => {
        alert("Test Drive booked successfully! A Revio representative will contact you shortly.");
        setTestDriveBooked(false);
        setTestDriveModalOpen(false);
        setTdName("");
        setTdPhone("");
        setTdDate("");
      }, 1000);
    } catch (err) {
      alert("Failed to submit test drive request. Please check details and try again.");
    }
  };

  const handleToggleSave = async () => {
    if (savingVehicle) return;
    setSavingVehicle(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (isSaved) {
          await supabase.from("saved_vehicles").delete().eq("user_id", user.id).eq("vehicle_id", currentVehicle.id);
          setIsSaved(false);
          alert(`Removed ${currentVehicle.title || "Vehicle"} from your Saved Vehicles.`);
        } else {
          await supabase.from("saved_vehicles").insert([{ user_id: user.id, vehicle_id: currentVehicle.id }]);
          setIsSaved(true);
          alert(`Saved ${currentVehicle.title || "Vehicle"} to your Customer Dashboard!`);
        }
      } else {
        // Guest mode with localStorage
        const stored = localStorage.getItem("revio_saved_vehicles");
        let list: string[] = stored ? JSON.parse(stored) : [];
        if (isSaved) {
          list = list.filter((vId) => vId !== currentVehicle.id);
          setIsSaved(false);
          alert(`Removed ${currentVehicle.title || "Vehicle"} from your favorites.`);
        } else {
          list.push(currentVehicle.id);
          setIsSaved(true);
          alert(`Saved ${currentVehicle.title || "Vehicle"} to your favorites!`);
        }
        localStorage.setItem("revio_saved_vehicles", JSON.stringify(list));
      }
    } catch (err: any) {
      // BUG-010 fix: Never expose raw Supabase error messages to users (may contain schema details)
      console.error("Save vehicle error:", err);
      alert("Unable to update your saved vehicles. Please try again later.");
    } finally {
      setSavingVehicle(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Revio Automotive, I am inquiring about the ${currentVehicle.year || 2026} ${currentVehicle.make || ''} ${currentVehicle.model || ''} (${formatCurrency(currentVehicle.price || 0)}) listed on the platform.`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left font-sans">
      {/* Back Link */}
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Marketplace Catalog
      </Link>

      {/* Main Title Banner & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <RevioConditionBadge condition={currentVehicle.conditionBadge} size="md" showTooltip />
            <span className="text-xs font-mono text-zinc-400 bg-dark-800 px-2.5 py-1 rounded-full border border-zinc-700">
              VIN: {currentVehicle.vin || "NAM-REVIO-VERIFIED"}
            </span>
            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {currentVehicle.location || "Windhoek"}, Namibia
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {currentVehicle.sellerType || "Certified Dealer"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white">{currentVehicle.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div>
            <span className="text-xs uppercase font-bold text-zinc-400 block">Revio Certified Price</span>
            <p className="text-3xl font-black text-orange-400 font-mono">{formatCurrency(currentVehicle.price)}</p>
            {selectedCurrency !== 'NAD' && (
              <p className="text-sm font-bold text-zinc-400 mt-1">{formatConverted(currentVehicle.price)}</p>
            )}
          </div>
          <DealScoreGauge dealScore={currentVehicle.dealScore} dealResult={dealResult} size="lg" />
        </div>
      </div>

      {/* Gallery & Quick Specs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: 360 Photo Studio Gallery & Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <PhotoGallery360
            images={
              currentVehicle.images && currentVehicle.images.length > 0
                ? currentVehicle.images
                : [currentVehicle.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"]
            }
            title={currentVehicle.title || "Vehicle"}
          />

          {/* Details Tab Buttons */}
          <div className="flex border-b border-zinc-800 space-x-6 text-sm font-bold pt-4">
            <button
              onClick={() => setActiveTab("overview")}
              className={`pb-3 transition-colors cursor-pointer ${activeTab === "overview"
                ? "text-orange-400 border-b-2 border-orange-500"
                : "text-zinc-400 hover:text-white"
                }`}
            >
              Vehicle Overview & Telemetry
            </button>
            <button
              onClick={() => setActiveTab("inspection")}
              className={`pb-3 flex items-center gap-1.5 transition-colors cursor-pointer ${activeTab === "inspection"
                ? "text-amber-400 border-b-2 border-amber-500"
                : "text-zinc-400 hover:text-white"
                }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Revio 150-Point Inspection
            </button>
            <button
              onClick={() => setActiveTab("finance")}
              className={`pb-3 flex items-center gap-1.5 transition-colors cursor-pointer ${activeTab === "finance"
                ? "text-emerald-400 border-b-2 border-emerald-500"
                : "text-zinc-400 hover:text-white"
                }`}
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              Ownership & Finance
            </button>
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* L.S Performance Video Review Embed (Top of Overview) */}
              {currentVehicle.youtube_video_id && (
                <div className="p-6 bg-dark-800 border border-red-500/30 rounded-2xl space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-white flex items-center gap-2">
                      <Flame className="w-5 h-5 text-red-500" /> L.S Performance Video Road Test & Review
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 text-[10px] font-black uppercase tracking-wider">
                      Official Review
                    </span>
                  </div>
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-zinc-700">
                    <iframe
                      src={`https://www.youtube.com/embed/${currentVehicle.youtube_video_id}?autoplay=0&rel=0`}
                      title="L.S Performance Video Review"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                </div>
              )}

              {/* Technical Specs */}
              <div className="p-6 bg-dark-800 border border-zinc-800 rounded-2xl space-y-4">
                <h3 className="text-base font-bold text-white">Full Technical Specifications</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Engine & Powertrain</span>
                    <span className="font-bold text-white">{currentVehicle.specs?.engine || currentVehicle.fuelType || "2.0L Turbo"}</span>
                  </div>
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Horsepower</span>
                    <span className="font-bold text-orange-400 font-mono">{currentVehicle.specs?.horsepower || currentVehicle.horsepower || 200} HP</span>
                  </div>
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Torque</span>
                    <span className="font-bold text-white font-mono">{currentVehicle.specs?.torque || 400} Nm</span>
                  </div>
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Fuel Consumption</span>
                    <span className="font-bold text-white">{currentVehicle.specs?.fuelConsumption || "8.2 L/100km"}</span>
                  </div>
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Transmission</span>
                    <span className="font-bold text-white">{currentVehicle.transmission || "Automatic"}</span>
                  </div>
                  <div className="bg-dark-900 p-3 rounded-xl border border-zinc-700/60">
                    <span className="text-zinc-400 text-[10px] block uppercase font-bold">Drivetrain</span>
                    <span className="font-bold text-white">{currentVehicle.specs?.drivetrain || "4x4 / AWD"}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-dark-800 border border-zinc-800 rounded-2xl space-y-3">
                <h3 className="text-base font-bold text-white">Vehicle Description & History</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {currentVehicle.description || "Revio Certified vehicle in top mechanical condition. Inspected and verified by Namibian master automotive technicians."}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: INSPECTION */}
          {activeTab === "inspection" && <InspectionReportTab vehicleId={currentVehicle.id} />}

          {/* TAB 3: FINANCE */}
          {activeTab === "finance" && (
            <div className="space-y-6">
              <FinanceCalculator initialPrice={currentVehicle.price} />

              {/* Fuel Cost Calculator — calculates actual monthly fuel cost from vehicle specs */}
              {currentVehicle.specs?.fuelConsumption && (
                <FuelCostCalculator
                  fuelConsumptionStr={currentVehicle.specs.fuelConsumption}
                  vehicleTitle={currentVehicle.title || ""}
                />
              )}
            </div>
          )}
        </div>

        {/* Right 1 Col: Comprehensive Enquiry & Action Box */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 bg-dark-800/90 border border-zinc-800 rounded-3xl space-y-6 shadow-2xl sticky top-24">
            <div className="space-y-3 border-b border-zinc-700/60 pb-4">
              <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block">
                Direct Seller & Vehicle Information
              </span>
              <h4 className="text-base font-bold text-white">{currentVehicle.dealership || currentVehicle.sellerName || "Indongo Toyota Windhoek"}</h4>
              <p className="text-xs text-zinc-400">{currentVehicle.sellerType || "Certified Dealer"} • {currentVehicle.location || "Windhoek"}</p>
              <div className="flex items-center gap-2 text-xs text-zinc-300 font-mono">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>+264 81 684 3094</span>
              </div>
            </div>

            {/* ACTION ENQUIRY BUTTONS */}
            <div className="space-y-3">
              <button
                onClick={() => setTestDriveModalOpen(true)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-ambient-glow transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Book VIP Test Drive
              </button>

              <button
                onClick={() => setConsultationModalOpen(true)}
                className="w-full py-3 rounded-xl bg-[#2E3440] hover:bg-[#3B4252] border border-[#4C566A] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-orange-400" />
                Book Vehicle Advisory Consultation
              </button>

              <a
                href={`https://wa.me/264816843094?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp Dealer / Seller Directly
              </a>

              <button
                onClick={() => setActiveTab("inspection")}
                className="w-full py-2.5 rounded-xl bg-dark-700 hover:bg-dark-600 border border-zinc-700 text-zinc-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                View 150-Point Diagnostic Report
              </button>

              <button
                onClick={handleToggleSave}
                disabled={savingVehicle}
                className={`w-full py-2.5 rounded-xl border font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSaved 
                    ? "bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/30" 
                    : "bg-dark-900 hover:bg-dark-800 border-zinc-800 text-zinc-300 hover:text-white"
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? "text-rose-500 fill-rose-500" : "text-rose-500"}`} />
                {savingVehicle ? "Updating..." : isSaved ? "Saved in Your Dashboard" : "Save Vehicle to Favorites"}
              </button>
            </div>

            {/* Seller Trust Badges */}
            <div className="pt-2 border-t border-zinc-800 space-y-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Revio Certified Marketplace</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified Namibian Registration & VIN</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>150-Point Master Diagnostic Checked</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VIP Test Drive Modal */}
      {testDriveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-dark-900 border border-zinc-700 rounded-3xl p-6 relative space-y-4 text-left">
            <button
              onClick={() => setTestDriveModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold cursor-pointer"
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-400" /> Book VIP Test Drive
            </h3>
            <p className="text-xs text-zinc-400">
              Schedule a test drive for <strong className="text-white">{currentVehicle.title}</strong> in {currentVehicle.location || "Windhoek"}.
            </p>

            <form onSubmit={handleTestDriveSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Johan Steenkamp"
                  value={tdName}
                  onChange={(e) => setTdName(e.target.value)}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">WhatsApp / Phone Number (Namibia)</label>
                <input
                  type="tel"
                  required
                  placeholder="+264 81 123 4567"
                  value={tdPhone}
                  onChange={(e) => setTdPhone(e.target.value)}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={tdDate}
                  onChange={(e) => setTdDate(e.target.value)}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                />
              </div>

              <button
                type="submit"
                disabled={testDriveBooked}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs shadow-ambient-glow transition-all cursor-pointer"
              >
                {testDriveBooked ? "Confirming Booking..." : "Confirm VIP Test Drive Booking"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Consultation Modal */}
      <ConsultationModal
        isOpen={consultationModalOpen}
        onClose={() => setConsultationModalOpen(false)}
        initialCategory="buying"
      />
    </div>
  );
}
