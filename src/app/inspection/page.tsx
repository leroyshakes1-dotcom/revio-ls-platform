"use client";

import React, { useState } from "react";
import { ShieldCheck, Calendar, MapPin, CheckCircle2, Clock, Activity, FileText, Download } from "lucide-react";
import InspectionReportTab from "@/components/marketplace/InspectionReportTab";

export default function InspectionPage() {
  const [activeTab, setActiveTab] = useState<"book" | "sample">("book");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const [formData, setFormData] = useState({
    vehicle: "",
    location: "Windhoek",
    package: "150-Point Full Digital (N$ 1,450)",
    date: "",
    contactInfo: ""
  });
  const [error, setError] = useState<string | null>(null);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingConfirmed(true);
    setError(null);

    try {
      const response = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle: formData.vehicle,
          location: formData.location,
          packageType: formData.package,
          date: formData.date,
          contactInfo: formData.contactInfo
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit booking');
      }
      
      setBookingConfirmed(false);
      alert("Inspection Booking Confirmed! A Revio Master Inspector will arrive at your location in Namibia.");
      setFormData({
        vehicle: "",
        location: "Windhoek",
        package: "150-Point Full Digital (N$ 1,450)",
        date: "",
        contactInfo: ""
      });
    } catch (err) {
      console.error(err);
      setBookingConfirmed(false);
      setError("Booking failed. Please try again or contact us directly.");
      alert("Failed to submit booking. Please check details and try again.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left font-sans">
      {/* Header Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-amber-950/40 border border-amber-500/40 shadow-2xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-xs font-bold flex items-center gap-1.5 shadow-gold-glow">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> Revio Certified Diagnostics
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          PROFESSIONAL 150-POINT VEHICLE INSPECTION
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Avoid costly pre-owned surprises. Our certified inspectors utilize digital paint thickness gauges, OBD-II ECU computer scans, cylinder compression testers, and road tests across Windhoek, Swakopmund, and Walvis Bay.
        </p>

        {/* Tab Switcher */}
        <div className="flex gap-4 pt-4 border-t border-zinc-700/60">
          <button
            onClick={() => setActiveTab("book")}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === "book"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-dark-900 text-zinc-400 hover:text-white border border-zinc-700"
            }`}
          >
            Book Pre-Purchase Inspection
          </button>
          <button
            onClick={() => setActiveTab("sample")}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
              activeTab === "sample"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
                : "bg-dark-900 text-zinc-400 hover:text-white border border-zinc-700"
            }`}
          >
            <FileText className="w-4 h-4" /> Live Sample 150-Point Report
          </button>
        </div>
      </div>

      {activeTab === "book" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Booking Form */}
          <div className="lg:col-span-2 p-8 bg-dark-800 border border-zinc-800 rounded-3xl space-y-6 shadow-2xl">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-400" /> Book an Inspector On-Site
            </h3>

            <form onSubmit={handleBooking} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Vehicle Make & Model</label>
                  <input
                    type="text"
                    required
                    value={formData.vehicle}
                    onChange={e => setFormData({ ...formData, vehicle: e.target.value })}
                    placeholder="e.g. 2023 Toyota Hilux 2.8 GD-6"
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Seller Location in Namibia</label>
                  <select
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                  >
                    <option value="Windhoek">Windhoek (Central Hub)</option>
                    <option value="Swakopmund">Swakopmund & Coastal Region</option>
                    <option value="Walvis Bay">Walvis Bay Depot</option>
                    <option value="Ondangwa">Ondangwa & Northern Region</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Inspection Package</label>
                  <select
                    value={formData.package}
                    onChange={e => setFormData({ ...formData, package: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                  >
                    <option value="150-Point Full Digital (N$ 1,450)">150-Point Comprehensive Digital (N$ 1,450)</option>
                    <option value="Pre-Purchase Motorsport Telemetry (N$ 2,200)">Pre-Purchase Supercar & 4x4 Telemetry (N$ 2,200)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-300 block mb-1">Preferred Inspection Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Client Contact Name & Phone</label>
                <input
                  type="text"
                  required
                  value={formData.contactInfo}
                  onChange={e => setFormData({ ...formData, contactInfo: e.target.value })}
                  placeholder="Johan Steenkamp - +264 81 123 4567"
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>

              <button
                type="submit"
                disabled={bookingConfirmed}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs shadow-ambient-glow transition-all"
              >
                {bookingConfirmed ? "Processing Booking..." : "Confirm Inspection Booking (Instant Quote)"}
              </button>
            </form>
          </div>

          {/* Right Info Sidebar */}
          <div className="lg:col-span-1 p-6 bg-dark-800 border border-zinc-800 rounded-3xl space-y-4 shadow-2xl">
            <h4 className="font-bold text-white text-sm">What Revio Inspectors Check:</h4>
            <ul className="space-y-2 text-xs text-zinc-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-orange-400" /> Paint micrometer body accident check
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-orange-400" /> OBD-II Computer ECU stored DTC faults
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-orange-400" /> Cylinder compression & fluid analysis
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-orange-400" /> Suspension, brake pads & rotor thickness
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-orange-400" /> Gearbox shift pressure under load
              </li>
            </ul>
          </div>
        </div>
      ) : (
        /* Live Sample Report */
        <InspectionReportTab vehicleId="veh-1" />
      )}
    </div>
  );
}
