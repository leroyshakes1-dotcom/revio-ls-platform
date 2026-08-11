"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CheckCircle2, Clock, X, Pencil, ChevronDown } from "lucide-react";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];
const TYPE_OPTIONS = ["All", "inspection", "test_drive", "consultation", "finance", "import"];

export default function AdminBookingsPage() {
    const [bookings, setBookings] = useState<any[]>([]);
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editNotes, setEditNotes] = useState("");
    const [editStatus, setEditStatus] = useState("");
    const [tab, setTab] = useState<"bookings" | "leads">("bookings");

    const load = async () => {
        setLoading(true);
        const [b, l] = await Promise.all([
            supabase.from("bookings").select("*").order("created_at", { ascending: false }),
            supabase.from("leads").select("*").order("created_at", { ascending: false }),
        ]);
        if (b.data) setBookings(b.data);
        if (l.data) setLeads(l.data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const updateBooking = async (id: string) => {
        await supabase.from("bookings").update({ status: editStatus, admin_notes: editNotes }).eq("id", id);
        setEditingId(null); load();
    };

    const updateLead = async (id: string, status: string) => {
        await supabase.from("leads").update({ status }).eq("id", id);
        load();
    };

    const safeBookings = Array.isArray(bookings) ? bookings : [];
    const safeLeads = Array.isArray(leads) ? leads : [];
    const filteredBookings = safeBookings.filter(b =>
        (typeFilter === "All" || b.type === typeFilter) &&
        (statusFilter === "All" || b.status === statusFilter)
    );

    const statusColor = (s: string) =>
        s === "confirmed" ? "bg-emerald-950 text-emerald-400" :
            s === "cancelled" ? "bg-red-950 text-red-400" :
                s === "completed" ? "bg-blue-950 text-blue-400" :
                    "bg-yellow-950 text-yellow-400";

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-black text-white">Bookings & Leads</h1>
                <p className="text-zinc-400 text-sm">{safeBookings.length} bookings · {safeLeads.length} leads & enquiries</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-[#1E2D45] pb-0">
                {["bookings", "leads"].map(t => (
                    <button key={t} onClick={() => setTab(t as any)}
                        className={`px-5 py-2.5 text-sm font-bold border-b-2 capitalize transition-all ${tab === t ? "border-orange-500 text-orange-400" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}>
                        {t} {t === "bookings" ? `(${safeBookings.length})` : `(${safeLeads.length})`}
                    </button>
                ))}
            </div>

            {tab === "bookings" && (
                <>
                    {/* Filters */}
                    <div className="flex flex-wrap gap-3">
                        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="bg-[#0D1425] border border-[#1E2D45] rounded-xl px-3 py-2 text-sm text-white">
                            {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
                        </select>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-[#0D1425] border border-[#1E2D45] rounded-xl px-3 py-2 text-sm text-white">
                            {["All", ...STATUS_OPTIONS].map(s => <option key={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="space-y-3">
                        {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                            filteredBookings.length === 0 ? <div className="py-12 text-center text-zinc-500">No bookings yet. They'll appear here once customers start booking.</div> :
                                filteredBookings.map((b) => (
                                    <div key={b.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5">
                                        {editingId === b.id ? (
                                            <div className="space-y-3">
                                                <div className="flex gap-2 flex-wrap">
                                                    {STATUS_OPTIONS.map(s => (
                                                        <button key={s} onClick={() => setEditStatus(s)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${editStatus === s ? statusColor(s) + " ring-1 ring-current" : "bg-[#111827] text-zinc-400"}`}>
                                                            {s}
                                                        </button>
                                                    ))}
                                                </div>
                                                <textarea rows={2} value={editNotes} onChange={e => setEditNotes(e.target.value)}
                                                    placeholder="Admin notes..." className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm resize-none" />
                                                <div className="flex gap-2">
                                                    <button onClick={() => updateBooking(b.id)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-lg">Save</button>
                                                    <button onClick={() => setEditingId(null)} className="px-4 py-2 bg-[#111827] text-zinc-400 text-sm font-bold rounded-lg">Cancel</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xs font-bold uppercase text-orange-400">{b.type?.replace("_", " ")}</span>
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColor(b.status || "pending")}`}>{b.status || "pending"}</span>
                                                    </div>
                                                    <p className="font-bold text-white">{b.name}</p>
                                                    <p className="text-xs text-zinc-400">{b.email} · {b.phone}</p>
                                                    {b.vehicle_title && <p className="text-xs text-zinc-500 mt-0.5">Vehicle: {b.vehicle_title}</p>}
                                                    {b.notes && <p className="text-xs text-zinc-500 mt-1 italic">"{b.notes}"</p>}
                                                    <p className="text-[10px] text-zinc-600 mt-2">{new Date(b.created_at).toLocaleString()}</p>
                                                </div>
                                                <button onClick={() => { setEditingId(b.id); setEditStatus(b.status || "pending"); setEditNotes(b.admin_notes || ""); }}
                                                    className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-all">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                    </div>
                </>
            )}

            {tab === "leads" && (
                <div className="space-y-3">
                    {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                        safeLeads.length === 0 ? <div className="py-12 text-center text-zinc-500">No leads yet.</div> :
                            safeLeads.map((l) => (
                                <div key={l.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold text-orange-400 uppercase">{l.lead_type || l.source || "enquiry"}</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${l.status === "new" ? "bg-blue-950 text-blue-400" : "bg-emerald-950 text-emerald-400"}`}>{l.status}</span>
                                        </div>
                                        <p className="font-bold text-white">{l.name}</p>
                                        <p className="text-xs text-zinc-400">{l.email} · {l.phone}</p>
                                        {l.notes && <p className="text-xs text-zinc-500 mt-1 italic">"{l.notes}"</p>}
                                        <p className="text-[10px] text-zinc-600 mt-2">{new Date(l.created_at).toLocaleString()}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {l.status === "new" && (
                                            <button onClick={() => updateLead(l.id, "contacted")} className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-400 text-xs font-bold rounded-lg transition-all">
                                                Mark Contacted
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
