"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Car, Search, Filter, Phone, CheckCircle2, Clock } from "lucide-react";
const fmtDate = (d: string) => new Date(d).toLocaleString('en-NA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function SellSubmissionsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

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
      console.error(err);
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

  const filteredLeads = leads.filter(l => {
    const matchesSearch = (l.name || '').toLowerCase().includes(search.toLowerCase()) || 
                          (l.phone || '').includes(search) ||
                          (l.notes || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || l.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Car className="w-6 h-6 text-revio-orange" /> Sell Submissions & Valuations
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage customer vehicle valuation and sell requests.</p>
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
            className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange appearance-none"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="listed">Listed</option>
            <option value="declined">Declined</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-zinc-400">Loading sell submissions...</div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-8 text-center text-zinc-400 bg-[#2E3440] rounded-xl border border-[#4C566A]">
          No sell submissions found matching your criteria.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="bg-[#2E3440] border border-[#4C566A] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    lead.status === 'new' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    lead.status === 'contacted' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    lead.status === 'listed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {lead.status || 'new'}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium">
                    {lead.created_at ? fmtDate(lead.created_at) : ''}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{lead.name || 'Unknown'}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                    {lead.phone && (
                      <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white">
                        <Phone className="w-3 h-3" /> {lead.phone}
                      </a>
                    )}
                  </div>
                </div>

                {lead.notes && (
                  <div className="p-3 rounded-lg bg-[#3B4252] border border-[#4C566A] text-xs text-zinc-300">
                    <span className="font-bold text-zinc-400 block mb-1">Submission Details:</span>
                    {lead.notes}
                  </div>
                )}
              </div>

              <div className="flex flex-row md:flex-col gap-2 min-w-[140px]">
                <select
                  value={lead.status || 'new'}
                  onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                  className="w-full px-3 py-2 bg-[#3B4252] border border-[#4C566A] rounded-lg text-xs font-bold text-white focus:outline-none focus:border-revio-orange"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="listed">Listed</option>
                  <option value="declined">Declined</option>
                </select>
                
                {(!lead.status || lead.status === 'new') && (
                  <button 
                    onClick={() => handleUpdateStatus(lead.id, 'contacted')}
                    className="flex-1 md:w-full flex items-center justify-center gap-1.5 py-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg text-xs font-bold transition-colors border border-blue-500/20"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Contacted
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
