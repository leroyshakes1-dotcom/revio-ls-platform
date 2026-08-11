"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getVehicles, getLeads, getInspections, getReviews, getDealers } from "@/lib/data";
import { Car, Users, Calendar, Flame, ShieldCheck, ArrowUpRight, Clock, Plus, CheckCircle2 } from "lucide-react";

export default function CMSDashboardPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [inspections, setInspections] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      const [v, l, i, r, d] = await Promise.all([
        getVehicles(),
        getLeads(),
        getInspections(),
        getReviews(),
        getDealers(),
      ]);
      setVehicles(v);
      setLeads(l);
      setInspections(i);
      setReviews(r);
      setDealers(d);
      setLoading(false);
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3 font-sans">
        <div className="w-10 h-10 border-4 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-400 font-bold">Loading CMS Overview Stats...</p>
      </div>
    );
  }

  const safeLeads = Array.isArray(leads) ? leads : [];
  const safeInspections = Array.isArray(inspections) ? inspections : [];
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  const newLeads = safeLeads.filter((l) => l.status === "new" || !l.status);
  const pendingInspections = safeInspections.filter((i) => i.status === "pending" || !i.status);

  return (
    <div className="space-y-8 text-left font-sans">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Staff CMS Control Hub</h1>
          <p className="text-xs text-zinc-400">Unified management for listings, leads, bookings, and content</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/cms/listings"
            className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add New Vehicle
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">Active Inventory</span>
            <div className="p-2 rounded-xl bg-orange-500/15 text-revio-orange">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-white font-mono">{safeVehicles.length}</p>
          <p className="text-[11px] text-zinc-400">Published marketplace cars</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">New Leads</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-400 font-mono">{newLeads.length}</p>
          <p className="text-[11px] text-zinc-400">Awaiting staff response</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">Pending Bookings</span>
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-cyan-400 font-mono">{pendingInspections.length}</p>
          <p className="text-[11px] text-zinc-400">Inspection & consultation requests</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">L.S Video Reviews</span>
            <div className="p-2 rounded-xl bg-red-500/15 text-red-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-red-400 font-mono">{safeReviews.length}</p>
          <p className="text-[11px] text-zinc-400">Published YouTube reviews</p>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads Preview */}
        <div className="p-6 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-4">
          <div className="flex items-center justify-between border-b border-[#4C566A] pb-3">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" /> Recent Customer Submissions
            </h2>
            <Link href="/cms/leads" className="text-xs font-bold text-revio-orange hover:underline flex items-center gap-1">
              View All Inbox <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {safeLeads.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No leads received yet.</p>
            ) : (
              safeLeads.slice(0, 4).map((l, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#2E3440] border border-[#4C566A] flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{l.customer_name || l.name || "Customer Lead"}</p>
                    <p className="text-[10px] text-zinc-400">{l.phone} · {l.lead_type || l.source}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    {l.status || "new"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Management Short-cuts */}
        <div className="p-6 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-4">
          <div className="border-b border-[#4C566A] pb-3">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-revio-orange" /> Core Staff Controls
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <Link
              href="/cms/listings"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-revio-orange transition-all space-y-2 group"
            >
              <Car className="w-5 h-5 text-revio-orange group-hover:scale-110 transition-transform" />
              <h4 className="font-black text-white">Manage Listings</h4>
              <p className="text-[10px] text-zinc-400">CRUD marketplace inventory & prices</p>
            </Link>

            <Link
              href="/cms/leads"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-emerald-400 transition-all space-y-2 group"
            >
              <Users className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <h4 className="font-black text-white">Leads Inbox</h4>
              <p className="text-[10px] text-zinc-400">Sell requests & contact messages</p>
            </Link>

            <Link
              href="/cms/reviews"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-red-400 transition-all space-y-2 group"
            >
              <Flame className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
              <h4 className="font-black text-white">L.S Performance</h4>
              <p className="text-[10px] text-zinc-400">Auto-pull YouTube video reviews</p>
            </Link>

            <Link
              href="/cms/dealers"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-cyan-400 transition-all space-y-2 group"
            >
              <ShieldCheck className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <h4 className="font-black text-white">Dealer Accounts</h4>
              <p className="text-[10px] text-zinc-400">Manage verified dealership profiles</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
