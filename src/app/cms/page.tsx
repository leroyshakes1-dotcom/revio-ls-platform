"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getReviews } from "@/lib/data";
import { cmsVehicles, cmsLeads, cmsSellSubmissions, cmsDealers, cmsInspections } from "@/lib/cms-client";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Car, Users, Calendar, Flame, ShieldCheck, ArrowUpRight, Clock, Plus, CheckCircle2, DollarSign, Send, TrendingUp, Award } from "lucide-react";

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
    try {
      const [vRes, lRes, sRes, iRes, rData, dRes] = await Promise.all([
        cmsVehicles.list(),
        cmsLeads.list(),
        cmsSellSubmissions.list(),
        cmsInspections.list(),
        getReviews(),
        cmsDealers.list(),
      ]);

      setVehicles(Array.isArray(vRes.data) ? vRes.data : []);
      setLeads(Array.isArray(lRes.data) ? lRes.data : []);
      setSellSubmissions(Array.isArray(sRes.data) ? sRes.data : []);
      setInspections(Array.isArray(iRes.data) ? iRes.data : []);
      setReviews(Array.isArray(rData) ? rData : []);
      setDealers(Array.isArray(dRes.data) ? dRes.data : []);
    } catch (err) {
      console.error("Error loading CMS overview stats:", err);
    } finally {
      setLoading(false);
    }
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
    <div className="space-y-8 text-left font-sans text-zinc-100">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3748] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-revio-orange/20 border border-revio-orange/40 text-[10px] font-black text-revio-orange font-heading uppercase tracking-wider">
              Management Portal
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white font-heading tracking-wide uppercase mt-1">
            Staff CMS Control Hub
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Real-time management for live inventory, customer valuation submissions, leads inbox, and L.S reviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/cms/sell-submissions"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs font-heading uppercase tracking-wider rounded-xl shadow-glow-orange flex items-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" /> Review Sell Requests
          </Link>
          <Link
            href="/cms/listings"
            className="px-5 py-2.5 btn-revio text-white font-black text-xs font-heading uppercase tracking-wider rounded-xl shadow-ambient-glow flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Vehicle
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-2 hover:border-revio-orange/60 transition-all shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider font-heading">Active Listings</span>
            <div className="p-2.5 rounded-2xl bg-revio-orange/20 text-revio-orange border border-revio-orange/40">
              <Car className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-white font-tabular leading-none">{safeVehicles.length}</p>
          <p className="text-xs text-zinc-400">Live marketplace inventory</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-2 hover:border-emerald-500/60 transition-all shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider font-heading">Inventory Value</span>
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-tabular leading-none">{formatCurrency(totalInventoryValue)}</p>
          <p className="text-xs text-zinc-400">Combined market value (NAD)</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-2 hover:border-cyan-500/60 transition-all shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider font-heading">Customer Leads</span>
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-cyan-400 font-tabular leading-none">{newLeads.length}</p>
          <p className="text-xs text-zinc-400">Consultations & bookings</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-2 hover:border-purple-500/60 transition-all shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider font-heading">150-Pt Inspections</span>
            <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-purple-400 font-tabular leading-none">{safeInspections.length}</p>
          <p className="text-xs text-zinc-400">Diagnostic certificates</p>
        </div>
      </div>

      {/* Quick Action Hub & Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Module Shortcuts */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-5 shadow-2xl">
          <h3 className="text-lg font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-revio-orange" /> Core Staff Workflows
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Link
              href="/cms/sell-submissions"
              className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] hover:border-emerald-500/60 transition-all space-y-1 block group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black font-heading uppercase text-white group-hover:text-emerald-400">Sell Submissions</span>
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-zinc-400">Promote customer car sell requests to live inventory</p>
            </Link>

            <Link
              href="/cms/inspections"
              className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] hover:border-purple-500/60 transition-all space-y-1 block group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black font-heading uppercase text-white group-hover:text-purple-400">150-Pt Inspections</span>
                <ArrowUpRight className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-[11px] text-zinc-400">Generate diagnostic checklists & verification certificates</p>
            </Link>

            <Link
              href="/cms/listings"
              className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] hover:border-revio-orange/60 transition-all space-y-1 block group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black font-heading uppercase text-white group-hover:text-revio-orange">Vehicle Listings</span>
                <ArrowUpRight className="w-4 h-4 text-revio-orange" />
              </div>
              <p className="text-[11px] text-zinc-400">Manage pre-owned inventory, badges, & pricing</p>
            </Link>

            <Link
              href="/cms/leads"
              className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] hover:border-cyan-500/60 transition-all space-y-1 block group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black font-heading uppercase text-white group-hover:text-cyan-400">Leads Inbox</span>
                <ArrowUpRight className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-[11px] text-zinc-400">Respond to consultations & WhatsApp inquiries</p>
            </Link>
          </div>
        </div>

        {/* Recent Valuation & Sell Submissions Preview */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#1E2530] border border-[#2D3748] space-y-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#2D3748] pb-3">
            <h3 className="text-lg font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-400" /> Recent Sell Requests ({valuationRequests.length})
            </h3>
            <Link href="/cms/sell-submissions" className="text-xs text-revio-orange font-black font-heading uppercase tracking-wider hover:underline">
              View All ➔
            </Link>
          </div>

          <div className="space-y-2.5">
            {valuationRequests.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No customer sell requests received yet.</p>
            ) : (
              valuationRequests.slice(0, 3).map((req, idx) => (
                <div key={req.id || idx} className="p-4 rounded-2xl bg-[#12161F] border border-[#2D3748] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white text-sm">{req.name || req.customer_name || "Seller"}</p>
                    <p className="text-xs text-zinc-400">{req.vehicle_title || req.notes || "Vehicle Valuation"}</p>
                  </div>
                  <Link
                    href="/cms/sell-submissions"
                    className="px-3.5 py-1.5 bg-revio-orange/20 hover:bg-revio-orange text-revio-orange hover:text-white border border-revio-orange/40 rounded-xl text-xs font-black font-heading uppercase transition-all"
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
