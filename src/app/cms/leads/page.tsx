"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getLeads } from "@/lib/data";
import { Users, Phone, Mail, Clock, CheckCircle2, Search, MessageSquare, Filter, ExternalLink } from "lucide-react";

export default function CMSLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    setLoading(true);
    const data = await getLeads();
    setLeads(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("leads")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
      setLeads(leads.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    } catch (err: any) {
      alert("Error updating lead status: " + err.message);
    }
  };

  const safeLeads = Array.isArray(leads) ? leads : [];
  const filtered = safeLeads.filter((l) => {
    const nameMatch = (l.customer_name || l.name || "").toLowerCase().includes(search.toLowerCase());
    const phoneMatch = (l.phone || "").includes(search);
    const notesMatch = (l.notes || l.vehicle_title || "").toLowerCase().includes(search.toLowerCase());
    const matchesSearch = nameMatch || phoneMatch || notesMatch;

    const matchesType =
      filterType === "all" ||
      (l.lead_type || l.type || "").toLowerCase().includes(filterType.toLowerCase());

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-revio-orange" /> Customer Leads Inbox
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage consultation requests, general inquiries, and valuation submissions.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search leads by customer name, phone, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-revio-orange"
          />
        </div>

        <div className="relative w-full sm:w-56">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange appearance-none cursor-pointer"
          >
            <option value="all">All Lead Types</option>
            <option value="consultation">Consultations</option>
            <option value="valuation">Valuations / Sell</option>
            <option value="contact">Contact Enquiries</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading customer leads inbox...</div>
      ) : (
        <div className="bg-[#3B4252] border border-[#4C566A] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2E3440] text-zinc-400 border-b border-[#4C566A] font-bold">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact & WhatsApp</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Inquiry / Vehicle Notes</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4C566A] text-zinc-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-400">
                      No customer leads found matching your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((l, idx) => {
                    const cleanPhone = (l.phone || "").replace(/[^0-9+]/g, "");
                    const whatsappUrl = cleanPhone
                      ? `https://wa.me/${cleanPhone.replace("+", "")}`
                      : null;

                    return (
                      <tr key={l.id || idx} className="hover:bg-[#434C5E]/50 transition-colors">
                        <td className="p-4 font-bold text-white flex items-center gap-2">
                          <Users className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <div>
                            <p>{l.customer_name || l.name || "Customer Lead"}</p>
                            {l.email && <p className="text-[10px] text-zinc-400 font-normal">{l.email}</p>}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <a href={`tel:${l.phone}`} className="text-revio-orange font-mono font-bold hover:underline">
                              {l.phone || "No Phone"}
                            </a>
                            {whatsappUrl && (
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1 hover:bg-emerald-500/20"
                                title="Open WhatsApp Chat"
                              >
                                <MessageSquare className="w-3 h-3" /> WhatsApp
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-0.5 rounded bg-[#2E3440] text-zinc-300 border border-[#4C566A] text-[10px] font-extrabold uppercase">
                            {l.lead_type || l.type || l.source || "lead"}
                          </span>
                        </td>
                        <td className="p-4 max-w-xs truncate text-zinc-300">
                          {l.notes || l.vehicle_title || "General Advisory Inquiry"}
                        </td>
                        <td className="p-4">
                          <select
                            value={l.status || "new"}
                            onChange={(e) => handleUpdateStatus(l.id, e.target.value)}
                            className="px-2.5 py-1 bg-[#2E3440] border border-[#4C566A] rounded-lg text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed / Responded</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
