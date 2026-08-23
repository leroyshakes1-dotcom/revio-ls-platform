"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getVehicles, getLeads, getInspections, getReviews, getDealers } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Car, Users, Calendar, Flame, ShieldCheck, ArrowUpRight, Clock, Plus, CheckCircle2, DollarSign, Send, TrendingUp, Award } from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function CMSDashboardPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [sellSubmissions, setSellSubmissions] = useState<any[]>([]);
  const [inspections, setInspections] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    setLoading(true);
    const [v, l, i, r, d] = await Promise.all([
      getVehicles(),
      getLeads(),
      getInspections(),
      getReviews(),
      getDealers(),
    ]);

    let rawSubmissions: any[] = [];
    try {
      const { data: subs } = await supabase.from("sell_submissions").select("*").order("created_at", { ascending: false });
      if (subs) rawSubmissions = subs;
    } catch {}

    setVehicles(Array.isArray(v) ? v : []);
    setLeads(Array.isArray(l) ? l : []);
    setSellSubmissions(rawSubmissions);
    setInspections(Array.isArray(i) ? i : []);
    setReviews(Array.isArray(r) ? r : []);
    setDealers(Array.isArray(d) ? d : []);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3 font-sans">
        <div className="w-10 h-10 border-4 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-400 font-bold">Loading CMS Overview Analytics...</p>
      </div>
    );
  }

  const safeLeads = Array.isArray(leads) ? leads : [];
  const safeSellSubmissions = Array.isArray(sellSubmissions) ? sellSubmissions : [];
  const safeInspections = Array.isArray(inspections) ? inspections : [];
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeReviews = Array.isArray(reviews) ? reviews : [];
  const safeDealers = Array.isArray(dealers) ? dealers : [];

  const newLeads = safeLeads.filter((l) => l.status === "new" || !l.status);
  
  // Format sell submissions to unify with valuation requests
  const formattedSellSubmissions = safeSellSubmissions.map((s) => ({
    id: s.id,
    name: s.seller_name,
    customer_name: s.seller_name,
    vehicle_title: `${s.year || ""} ${s.make || ""} ${s.model || ""}`.trim(),
    notes: s.notes || `Asking Price: ${s.asking_price ? formatCurrency(s.asking_price) : "Open Offer"}`,
    status: s.status || "new",
  }));

  const valuationRequests = [
    ...formattedSellSubmissions,
    ...safeLeads.filter((l) => l.type === "valuation" || l.lead_type === "valuation")
  ];
  const pendingInspections = safeInspections.filter((i) => i.status === "pending" || !i.status);

  // Calculate Total Inventory Value (NAD)
  const totalInventoryValue = safeVehicles.reduce((acc, v) => acc + Number(v.price_nad || v.price || 0), 0);

  return (
    <div className="space-y-8 text-left font-sans">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Staff CMS Control Hub</h1>
          <p className="text-xs text-zinc-400">Unified management for listings, leads, bookings, valuation requests, and reviews.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/cms/sell-submissions"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all"
          >
            <Send className="w-4 h-4" /> Review Sell Requests
          </Link>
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
          <p className="text-[11px] text-zinc-400">Published marketplace vehicles</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">Total Inventory Value</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">{formatCurrency(totalInventoryValue)}</p>
          <p className="text-[11px] text-zinc-400">Combined market asset value</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">New Customer Leads</span>
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-cyan-400 font-mono">{newLeads.length}</p>
          <p className="text-[11px] text-zinc-400">Awaiting staff response</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">150-Pt Inspections</span>
            <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-purple-400 font-mono">{safeInspections.length}</p>
          <p className="text-[11px] text-zinc-400">Verified diagnostic reports</p>
        </div>
      </div>

      {/* Quick Action Hub & Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module Shortcuts */}
        <div className="p-6 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-4 shadow-2xl">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-revio-orange" /> Core Staff Workflows
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/cms/sell-submissions"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-emerald-500/50 transition-all space-y-1 block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Sell Submissions</span>
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[10px] text-zinc-400">Promote customer car sell requests to live cards</p>
            </Link>

            <Link
              href="/cms/inspections"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-purple-500/50 transition-all space-y-1 block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">150-Pt Inspections</span>
                <ArrowUpRight className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-[10px] text-zinc-400">Generate diagnostic checklists & verification certificates</p>
            </Link>

            <Link
              href="/cms/listings"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-revio-orange/50 transition-all space-y-1 block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Vehicle Listings</span>
                <ArrowUpRight className="w-4 h-4 text-revio-orange" />
              </div>
              <p className="text-[10px] text-zinc-400">Manage pre-owned inventory, badges, & pricing</p>
            </Link>

            <Link
              href="/cms/leads"
              className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] hover:border-cyan-500/50 transition-all space-y-1 block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Leads Inbox</span>
                <ArrowUpRight className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-[10px] text-zinc-400">Respond to consultations & WhatsApp inquiries</p>
            </Link>
          </div>
        </div>

        {/* Recent Valuation & Sell Submissions Preview */}
        <div className="p-6 rounded-3xl bg-[#3B4252] border border-[#4C566A] space-y-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-400" /> Recent Sell Requests ({valuationRequests.length})
            </h3>
            <Link href="/cms/sell-submissions" className="text-xs text-revio-orange font-bold hover:underline">
              View All ➔
            </Link>
          </div>

          <div className="space-y-2">
            {valuationRequests.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No customer sell requests received yet.</p>
            ) : (
              valuationRequests.slice(0, 3).map((req, idx) => (
                <div key={req.id || idx} className="p-3 rounded-xl bg-[#2E3440] border border-[#4C566A] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{req.name || req.customer_name || "Seller"}</p>
                    <p className="text-[10px] text-zinc-400">{req.vehicle_title || req.notes || "Vehicle Valuation"}</p>
                  </div>
                  <Link
                    href="/cms/sell-submissions"
                    className="px-2.5 py-1 bg-revio-orange/20 text-revio-orange hover:bg-revio-orange hover:text-white rounded-lg text-[10px] font-bold transition-all"
                  >
                    Promote
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
