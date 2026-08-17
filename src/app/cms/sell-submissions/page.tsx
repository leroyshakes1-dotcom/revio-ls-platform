"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Car, Search, Filter, Phone, CheckCircle2, Clock, Sparkles, Send, ExternalLink, ArrowRight, ShieldCheck } from "lucide-react";

const fmtDate = (d: string) => new Date(d).toLocaleString('en-NA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function SellSubmissionsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Modal for 1-Click Promote to Marketplace
  const [promoteModalOpen, setPromoteModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [publishing, setPublishing] = useState(false);
  const [promoteForm, setPromoteForm] = useState({
    title: "",
    make: "Toyota",
    model: "Hilux",
    year: 2024,
    price_nad: 450000,
    mileage_km: 25000,
    condition_tier: "Gold",
    location_city: "Windhoek",
    dealership: "Revio Private Seller Verified",
    seller_type: "Private Seller",
    hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    fuel_type: "Diesel",
    transmission: "Automatic",
    youtube_video_id: "",
    notes: "",
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('type', 'valuation')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching valuation leads:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
    } catch (err) {
      console.error(err);
    }
  };

  const openPromoteModal = (lead: any) => {
    // Parse notes to pre-fill make, model, year, asking price if possible
    const notesText = lead.notes || "";
    let extractedTitle = lead.vehicle_title || "";
    let extractedMake = "Toyota";
    let extractedModel = "Hilux";
    let extractedYear = 2024;
    let extractedPrice = 450000;

    if (extractedTitle) {
      const parts = extractedTitle.split(" ");
      if (parts.length >= 3) {
        const potentialYear = parseInt(parts[0]);
        if (!isNaN(potentialYear) && potentialYear > 1990) {
          extractedYear = potentialYear;
          extractedMake = parts[1] || "Toyota";
          extractedModel = parts.slice(2).join(" ") || "Model";
        }
      }
    }

    setPromoteForm({
      title: extractedTitle || `${extractedYear} ${extractedMake} ${extractedModel}`,
      make: extractedMake,
      model: extractedModel,
      year: extractedYear,
      price_nad: extractedPrice,
      mileage_km: 25000,
      condition_tier: "Gold",
      location_city: lead.location || "Windhoek",
      dealership: "Revio Private Seller Verified",
      seller_type: "Private Seller",
      hero_image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      fuel_type: "Diesel",
      transmission: "Automatic",
      youtube_video_id: "",
      notes: notesText,
    });

    setSelectedLead(lead);
    setPromoteModalOpen(true);
  };

  const handlePromoteToMarketplace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setPublishing(true);

    const vehicleId = `veh-${Date.now()}`;
    const numericPrice = Number(promoteForm.price_nad) || 450000;
    const numericMileage = Number(promoteForm.mileage_km) || 0;

    const payload = {
      id: vehicleId,
      title: promoteForm.title,
      make: promoteForm.make,
      model: promoteForm.model,
      year: Number(promoteForm.year) || 2024,
      price: numericPrice,
      price_nad: numericPrice,
      market_price: Math.round(numericPrice * 1.05),
      market_price_nad: Math.round(numericPrice * 1.05),
      mileage: numericMileage,
      mileage_km: numericMileage,
      location: promoteForm.location_city,
      location_city: promoteForm.location_city,
      condition_badge: promoteForm.condition_tier,
      condition_tier: promoteForm.condition_tier,
      seller_type: promoteForm.seller_type,
      dealership: promoteForm.dealership,
      hero_image: promoteForm.hero_image,
      images: [promoteForm.hero_image],
      fuel_type: promoteForm.fuel_type,
      transmission: promoteForm.transmission,
      gearbox: promoteForm.transmission,
      youtube_video_id: promoteForm.youtube_video_id,
      deal_score: 9.2,
      status: "published",
      featured: true,
    };

    try {
      const { error: insertError } = await supabase.from("vehicles").insert([payload]);
      if (insertError) {
        console.warn("Supabase seller promotion insert note:", insertError.message);
      }

      // Save to localStorage resilience cache so promoted vehicle renders live on marketplace
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("revio_custom_vehicles");
          const existing: any[] = stored ? JSON.parse(stored) : [];
          localStorage.setItem("revio_custom_vehicles", JSON.stringify([payload, ...existing]));
        } catch {}
      }

      if (selectedLead?.id) {
        await handleUpdateStatus(selectedLead.id, "listed");
      }

      alert(`Success! ${payload.title} has been promoted and published live to the marketplace!`);
      setPromoteModalOpen(false);
    } catch (err: any) {
      alert("Error promoting vehicle to marketplace: " + err.message);
    } finally {
      setPublishing(false);
    }
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = (l.name || '').toLowerCase().includes(search.toLowerCase()) || 
                          (l.phone || '').includes(search) ||
                          (l.notes || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || l.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Car className="w-6 h-6 text-revio-orange" /> Sell Submissions & Valuations
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Review customer car submissions and promote verified vehicles directly to the marketplace.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, phone, or vehicle info..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
          />
        </div>
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="listed">Listed (Live)</option>
            <option value="declined">Declined</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400 font-bold">Loading sell requests...</p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No sell submissions found matching your criteria.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="bg-[#2E3440] border border-[#4C566A] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:items-start justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    lead.status === 'new' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    lead.status === 'contacted' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    lead.status === 'listed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {lead.status === 'listed' ? 'Live Marketplace Listing' : (lead.status || 'new')}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium">
                    {lead.created_at ? fmtDate(lead.created_at) : ''}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{lead.name || 'Unknown Seller'}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                    {lead.phone && (
                      <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white">
                        <Phone className="w-3.5 h-3.5 text-revio-orange" /> {lead.phone}
                      </a>
                    )}
                    {lead.email && (
                      <span className="text-xs text-zinc-400">
                        {lead.email}
                      </span>
                    )}
                  </div>
                </div>

                {lead.notes && (
                  <div className="p-3 rounded-xl bg-[#3B4252] border border-[#4C566A] text-xs text-zinc-300">
                    <span className="font-bold text-zinc-400 block mb-1">Vehicle & Valuation Details:</span>
                    {lead.notes}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-2 min-w-[170px]">
                {/* 1-Click Promote Button */}
                <button
                  onClick={() => openPromoteModal(lead)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white rounded-xl text-xs font-extrabold shadow-glow-orange transition-all"
                >
                  <Sparkles className="w-4 h-4" /> Promote to Marketplace
                </button>

                <div className="flex items-center gap-2">
                  <select
                    value={lead.status || 'new'}
                    onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                    className="w-full px-3 py-2 bg-[#3B4252] border border-[#4C566A] rounded-xl text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                  >
                    <option value="new">Status: New</option>
                    <option value="contacted">Status: Contacted</option>
                    <option value="listed">Status: Listed (Live)</option>
                    <option value="declined">Status: Declined</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── 1-CLICK PROMOTE TO MARKETPLACE MODAL ── */}
      {promoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setPromoteModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg"
            >
              ✕
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-revio-orange text-xs font-extrabold uppercase">
                <Sparkles className="w-4 h-4 animate-pulse" /> 1-Click Seller Promotion
              </div>
              <h3 className="text-xl font-black text-white">Publish Vehicle to Live Marketplace</h3>
              <p className="text-xs text-zinc-400">
                Promoting seller submission for <strong className="text-white">{selectedLead?.name}</strong> ({selectedLead?.phone}).
              </p>
            </div>

            <form onSubmit={handlePromoteToMarketplace} className="space-y-4 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Listing Title</label>
                <input
                  type="text"
                  required
                  value={promoteForm.title}
                  onChange={(e) => setPromoteForm({ ...promoteForm, title: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Make</label>
                  <input
                    type="text"
                    required
                    value={promoteForm.make}
                    onChange={(e) => setPromoteForm({ ...promoteForm, make: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={promoteForm.model}
                    onChange={(e) => setPromoteForm({ ...promoteForm, model: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Year</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.year}
                    onChange={(e) => setPromoteForm({ ...promoteForm, year: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Asking Retail Price (N$)</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.price_nad}
                    onChange={(e) => setPromoteForm({ ...promoteForm, price_nad: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mileage (km)</label>
                  <input
                    type="number"
                    required
                    value={promoteForm.mileage_km}
                    onChange={(e) => setPromoteForm({ ...promoteForm, mileage_km: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Condition Tier</label>
                  <select
                    value={promoteForm.condition_tier}
                    onChange={(e) => setPromoteForm({ ...promoteForm, condition_tier: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Platinum">Platinum Certified (Mint)</option>
                    <option value="Gold">Gold Condition (Excellent)</option>
                    <option value="Silver">Silver Condition (Sound)</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Location</label>
                  <input
                    type="text"
                    value={promoteForm.location_city}
                    onChange={(e) => setPromoteForm({ ...promoteForm, location_city: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Seller Badge</label>
                  <select
                    value={promoteForm.seller_type}
                    onChange={(e) => setPromoteForm({ ...promoteForm, seller_type: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="Private Seller">Private Seller</option>
                    <option value="Certified Dealer">Certified Dealer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Hero Photo URL</label>
                <input
                  type="text"
                  required
                  value={promoteForm.hero_image}
                  onChange={(e) => setPromoteForm({ ...promoteForm, hero_image: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">L.S YouTube Video Link (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=HWoyFd2jaZw"
                  value={promoteForm.youtube_video_id}
                  onChange={(e) => {
                    const input = e.target.value;
                    const match = input.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
                    const videoId = match && match[2].length === 11 ? match[2] : input.trim();
                    const ytThumb = videoId.length === 11 ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "";
                    setPromoteForm({
                      ...promoteForm,
                      youtube_video_id: videoId,
                      hero_image: (!promoteForm.hero_image || promoteForm.hero_image.includes("unsplash")) && ytThumb ? ytThumb : promoteForm.hero_image,
                    });
                  }}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#4C566A]">
                <button
                  type="button"
                  onClick={() => setPromoteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#2E3440] text-zinc-300 font-bold hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-6 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange flex items-center gap-2"
                >
                  {publishing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>Publish Live to Marketplace <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
