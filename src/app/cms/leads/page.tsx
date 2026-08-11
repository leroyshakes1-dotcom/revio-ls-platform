"use client";

import React, { useEffect, useState } from "react";
import { getLeads } from "@/lib/data";
import { Users, Phone, Mail, Clock, CheckCircle2, Search } from "lucide-react";

export default function CMSLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getLeads();
      setLeads(data);
      setLoading(false);
    }
    load();
  }, []);

  const safeLeads = Array.isArray(leads) ? leads : [];
  const filtered = safeLeads.filter(
    (l) =>
      (l.customer_name || l.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (l.phone || "").includes(search)
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="border-b border-[#4C566A] pb-5">
        <h1 className="text-2xl font-black text-white">Customer Leads Inbox</h1>
        <p className="text-xs text-zinc-400">All sell submissions, valuation requests, and contact inquiries</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Search leads by customer name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#3B4252] border border-[#4C566A] rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {loading ? (
        <p className="text-xs text-zinc-400 py-10 text-center">Loading customer leads inbox...</p>
      ) : (
        <div className="bg-[#3B4252] border border-[#4C566A] rounded-3xl overflow-hidden shadow-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#2E3440] text-zinc-400 border-b border-[#4C566A]">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Contact Phone</th>
                <th className="p-4">Type / Source</th>
                <th className="p-4">Notes / Vehicle</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4C566A] text-zinc-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-zinc-400">No leads found.</td>
                </tr>
              ) : (
                filtered.map((l, idx) => (
                  <tr key={l.id || idx} className="hover:bg-[#434C5E]/50">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>{l.customer_name || l.name || "Customer Lead"}</span>
                    </td>
                    <td className="p-4 font-mono">
                      <a href={`tel:${l.phone}`} className="text-revio-orange hover:underline">
                        {l.phone}
                      </a>
                    </td>
                    <td className="p-4 uppercase text-[10px] font-bold text-zinc-300">
                      {l.lead_type || l.source || "sell_form"}
                    </td>
                    <td className="p-4 max-w-xs truncate text-zinc-400">
                      {l.notes || l.vehicle_title || "General Enquiry"}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        {l.status || "new"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
