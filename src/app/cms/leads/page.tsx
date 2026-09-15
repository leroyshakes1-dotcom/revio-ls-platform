"use client";

import React, { useEffect, useState } from "react";
import { cmsLeads } from "@/lib/cms-client";
import { 
  Users, Phone, Mail, Clock, CheckCircle2, Search, MessageSquare, 
  Filter, ExternalLink, Car, MapPin, Calendar, X, FileText, ChevronRight 
} from "lucide-react";

const fmtDate = (d: string) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleString("en-NA", { 
      day: "2-digit", 
      month: "short", 
      year: "numeric", 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  } catch {
    return d;
  }
};

export default function CMSLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedLead, setSelectedLead] = useState<any | null>(null);

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    setLoading(true);
    const result = await cmsLeads.list();
    setLeads(Array.isArray(result.data) ? result.data : []);
    if (result.error) console.error("Error loading leads:", result.error);
    setLoading(false);
  }

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const result = await cmsLeads.updateStatus(id, newStatus);
    if (result.error) {
      alert("Error updating lead status: " + result.error);
      return;
    }
    setLeads(leads.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    if (selectedLead && selectedLead.id === id) {
      setSelectedLead({ ...selectedLead, status: newStatus });
    }
  };

  const getVehicleDisplay = (lead: any) => {
    if (lead.year || lead.make || lead.model) {
      return [lead.year, lead.make, lead.model].filter(Boolean).join(" ");
    }
    if (lead.vehicle_title) return lead.vehicle_title;
    const match = (lead.notes || "").match(/\[Vehicle:\s*([^\]]+)\]/i);
    if (match && match[1] && match[1] !== "N/A") return match[1];
    return null;
  };

  const getLocationDisplay = (lead: any) => {
    if (lead.location) return lead.location;
    const match = (lead.notes || "").match(/\[Location:\s*([^\]]+)\]/i);
    if (match && match[1] && match[1] !== "N/A") return match[1];
    return "Namibia";
  };

  const safeLeads = Array.isArray(leads) ? leads : [];
  const filtered = safeLeads.filter((l) => {
    const veh = getVehicleDisplay(l) || "";
    const nameMatch = (l.customer_name || l.name || "").toLowerCase().includes(search.toLowerCase());
    const phoneMatch = (l.phone || "").includes(search);
    const notesMatch = (l.notes || "").toLowerCase().includes(search.toLowerCase());
    const vehMatch = veh.toLowerCase().includes(search.toLowerCase());
    const matchesSearch = nameMatch || phoneMatch || notesMatch || vehMatch;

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
          <p className="text-xs text-zinc-400 mt-1">Manage consultation requests, vehicle test drive bookings, and valuation submissions.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-[#2E3440] border border-[#4C566A] text-zinc-300 rounded-xl text-xs font-bold font-mono">
            {filtered.length} Total Leads
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search leads by customer name, phone, selected vehicle, or notes..."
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
            <option value="booking">Test Drive Bookings</option>
            <option value="finance">Finance Pre-Approvals</option>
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
                  <th className="p-4">Vehicle Selected</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4C566A] text-zinc-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-zinc-400">
                      No customer leads found matching your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((l, idx) => {
                    const cleanPhone = (l.phone || "").replace(/[^0-9+]/g, "");
                    const whatsappUrl = cleanPhone
                      ? `https://wa.me/${cleanPhone.replace("+", "")}`
                      : null;
                    const veh = getVehicleDisplay(l);
                    const loc = getLocationDisplay(l);

                    return (
                      <tr 
                        key={l.id || idx} 
                        className="hover:bg-[#434C5E]/50 transition-colors cursor-pointer"
                        onClick={() => setSelectedLead(l)}
                      >
                        <td className="p-4 font-bold text-white">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                            <div>
                              <p className="hover:text-revio-orange transition-colors">
                                {l.customer_name || l.name || "Customer Lead"}
                              </p>
                              {l.email && <p className="text-[10px] text-zinc-400 font-normal">{l.email}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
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
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                            l.lead_type === 'booking' || l.type === 'booking' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30' :
                            l.lead_type === 'finance' || l.type === 'finance' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' :
                            l.lead_type === 'valuation' || l.type === 'valuation' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                            'bg-[#2E3440] text-zinc-300 border border-[#4C566A]'
                          }`}>
                            {l.lead_type || l.type || l.source || "lead"}
                          </span>
                        </td>
                        <td className="p-4">
                          {veh ? (
                            <div className="flex items-center gap-1.5 text-zinc-100 font-bold">
                              <Car className="w-3.5 h-3.5 text-revio-orange flex-shrink-0" />
                              <span className="truncate max-w-[200px]" title={veh}>{veh}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-500 italic text-[11px]">None specified</span>
                          )}
                        </td>
                        <td className="p-4 text-zinc-300">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-zinc-500" /> {loc}
                          </span>
                        </td>
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={l.status || "new"}
                            onChange={(e) => handleUpdateStatus(l.id, e.target.value)}
                            className="px-2.5 py-1 bg-[#2E3440] border border-[#4C566A] rounded-lg text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLead(l);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#2E3440] hover:bg-revio-orange text-zinc-300 hover:text-white text-xs font-bold border border-[#4C566A] transition-colors"
                          >
                            Details
                          </button>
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

      {/* Interactive Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-6 text-left max-h-[90vh] overflow-y-auto shadow-2xl">
            <button 
              onClick={() => setSelectedLead(null)} 
              className="absolute top-5 right-5 text-zinc-400 hover:text-white font-bold text-xl cursor-pointer p-1"
            >
              ✕
            </button>

            <div className="space-y-2 border-b border-[#4C566A] pb-4">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  selectedLead.lead_type === 'booking' || selectedLead.type === 'booking' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30' :
                  selectedLead.lead_type === 'finance' || selectedLead.type === 'finance' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' :
                  selectedLead.lead_type === 'valuation' || selectedLead.type === 'valuation' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                  'bg-[#2E3440] text-zinc-300 border border-[#4C566A]'
                }`}>
                  {selectedLead.lead_type || selectedLead.type || 'Customer Lead'}
                </span>
                <span className="text-zinc-500 text-xs">
                  {fmtDate(selectedLead.created_at)}
                </span>
              </div>
              <h2 className="text-2xl font-black text-white">
                {selectedLead.customer_name || selectedLead.name || "Customer Lead"}
              </h2>
            </div>

            {/* Selected Vehicle Card */}
            <div className="p-4 rounded-2xl bg-[#2E3440] border border-[#4C566A] space-y-2">
              <span className="text-[10px] font-black text-revio-orange uppercase tracking-wider flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5" /> Selected Vehicle
              </span>
              <p className="text-base font-bold text-white">
                {getVehicleDisplay(selectedLead) || "No specific vehicle selected (General Inquiry)"}
              </p>
              {(selectedLead.make || selectedLead.model || selectedLead.year) && (
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  {selectedLead.year && (
                    <span className="px-2 py-0.5 rounded bg-[#3B4252] text-zinc-300 border border-[#4C566A]">
                      Year: {selectedLead.year}
                    </span>
                  )}
                  {selectedLead.make && (
                    <span className="px-2 py-0.5 rounded bg-[#3B4252] text-zinc-300 border border-[#4C566A]">
                      Make: {selectedLead.make}
                    </span>
                  )}
                  {selectedLead.model && (
                    <span className="px-2 py-0.5 rounded bg-[#3B4252] text-zinc-300 border border-[#4C566A]">
                      Model: {selectedLead.model}
                    </span>
                  )}
                  {selectedLead.mileage_km && (
                    <span className="px-2 py-0.5 rounded bg-[#3B4252] text-zinc-300 border border-[#4C566A]">
                      Mileage: {Number(selectedLead.mileage_km).toLocaleString()} km
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Customer Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-[#2E3440] border border-[#4C566A] space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase block">Phone / WhatsApp</span>
                <div className="flex items-center gap-2">
                  <a href={`tel:${selectedLead.phone}`} className="text-white font-mono font-bold hover:text-revio-orange transition-colors">
                    {selectedLead.phone || "Not provided"}
                  </a>
                  {selectedLead.phone && (
                    <a
                      href={`https://wa.me/${(selectedLead.phone || '').replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 hover:bg-emerald-500/25"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#2E3440] border border-[#4C566A] space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase block">Email Address</span>
                <a href={`mailto:${selectedLead.email}`} className="text-white hover:text-revio-orange transition-colors truncate block">
                  {selectedLead.email || "Not provided"}
                </a>
              </div>

              <div className="p-3.5 rounded-xl bg-[#2E3440] border border-[#4C566A] space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase block">Location / Town</span>
                <p className="text-white font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {getLocationDisplay(selectedLead)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#2E3440] border border-[#4C566A] space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase block">Lead Status</span>
                <select
                  value={selectedLead.status || "new"}
                  onChange={(e) => handleUpdateStatus(selectedLead.id, e.target.value)}
                  className="w-full bg-[#3B4252] border border-[#4C566A] rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-revio-orange"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed / Responded</option>
                </select>
              </div>
            </div>

            {/* Complete Notes Section */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">
                Full Inquiry Notes & Message
              </span>
              <div className="p-4 rounded-xl bg-[#2E3440] border border-[#4C566A] text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
                {selectedLead.notes || "No additional customer notes submitted."}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="pt-3 border-t border-[#4C566A] flex flex-wrap items-center justify-end gap-3">
              {selectedLead.phone && (
                <a
                  href={`https://wa.me/${(selectedLead.phone || '').replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Chat on WhatsApp
                </a>
              )}
              {selectedLead.phone && (
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="px-4 py-2 rounded-xl bg-[#2E3440] hover:bg-[#434C5E] text-white font-bold text-xs flex items-center gap-1.5 border border-[#4C566A]"
                >
                  <Phone className="w-3.5 h-3.5" /> Call Customer
                </a>
              )}
              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 rounded-xl bg-[#4C566A] hover:bg-[#5E81AC] text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
