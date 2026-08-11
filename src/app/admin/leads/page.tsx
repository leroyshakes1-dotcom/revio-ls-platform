"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, Search, Pencil, CheckCircle2, MessageSquare, X, Download } from "lucide-react";

const STATUS_OPTIONS = ["new", "contacted", "qualified", "converted", "lost"];

export default function AdminLeadsPage() {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editNotes, setEditNotes] = useState("");
    const [editStatus, setEditStatus] = useState("");
    const [success, setSuccess] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
        if (data) setLeads(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const updateLead = async (id: string) => {
        await supabase.from("leads").update({ status: editStatus, notes: editNotes }).eq("id", id);
        setEditingId(null); setSuccess("Lead updated!"); load();
        setTimeout(() => setSuccess(null), 3000);
    };

    const safeLeads = Array.isArray(leads) ? leads : [];
    const filtered = safeLeads.filter(l =>
        (statusFilter === "All" || l.status === statusFilter) &&
        (!search || l.name?.toLowerCase().includes(search.toLowerCase()) || l.email?.toLowerCase().includes(search.toLowerCase()) || l.phone?.includes(search))
    );

    const statusColor = (s: string) =>
        s === "new" ? "bg-blue-950 text-blue-400" :
            s === "contacted" ? "bg-yellow-950 text-yellow-400" :
                s === "qualified" ? "bg-cyan-950 text-cyan-400" :
                    s === "converted" ? "bg-emerald-950 text-emerald-400" :
                        "bg-red-950 text-red-400";

    const exportCSV = () => {
        const header = "Name,Email,Phone,Type,Source,Status,Location,Notes,Created\n";
        const rows = safeLeads.map(l => `"${l.name}","${l.email || ""}","${l.phone || ""}","${l.lead_type || ""}","${l.source || ""}","${l.status}","${l.location || ""}","${(l.notes || "").replace(/"/g, '""')}","${l.created_at}"`).join("\n");
        const blob = new Blob([header + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `revio-leads-${new Date().toISOString().split("T")[0]}.csv`; a.click();
    };

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><Users className="w-6 h-6 text-cyan-400" /> Lead Manager</h1>
                    <p className="text-zinc-400 text-sm">{safeLeads.length} total leads · {safeLeads.filter(l => l.status === "new").length} new</p>
                </div>
                <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-[#0D1425] border border-[#1E2D45] text-zinc-300 text-sm font-bold rounded-xl hover:border-orange-500/30 transition-all">
                    <Download className="w-4 h-4" /> Export CSV
                </button>
            </div>

            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..."
                        className="w-full bg-[#0D1425] border border-[#1E2D45] rounded-xl pl-10 pr-4 py-2.5 text-white text-sm" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-[#0D1425] border border-[#1E2D45] rounded-xl px-3 py-2.5 text-sm text-white">
                    <option>All</option>
                    {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>

            <div className="space-y-3">
                {loading ? <div className="py-12 text-center text-zinc-500">Loading...</div> :
                    filtered.length === 0 ? <div className="py-12 text-center text-zinc-500">No leads found.</div> :
                        filtered.map((l) => (
                            <div key={l.id} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5">
                                {editingId === l.id ? (
                                    <div className="space-y-3">
                                        <div className="flex gap-2 flex-wrap">
                                            {STATUS_OPTIONS.map(s => (
                                                <button key={s} onClick={() => setEditStatus(s)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${editStatus === s ? statusColor(s) + " ring-1 ring-current" : "bg-[#111827] text-zinc-400"}`}>
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                        <textarea rows={2} value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="Follow-up notes..."
                                            className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-2.5 text-white text-sm resize-none" />
                                        <div className="flex gap-2">
                                            <button onClick={() => updateLead(l.id)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-lg">Save</button>
                                            <button onClick={() => setEditingId(null)} className="px-4 py-2 bg-[#111827] text-zinc-400 text-sm font-bold rounded-lg hover:text-white">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <span className="text-xs font-bold text-orange-400 uppercase">{l.lead_type || l.source || "enquiry"}</span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColor(l.status || "new")}`}>{l.status || "new"}</span>
                                                {l.category && <span className="text-[10px] text-zinc-600 font-medium">· {l.category}</span>}
                                            </div>
                                            <p className="font-bold text-white">{l.name}</p>
                                            <div className="text-xs text-zinc-400 space-x-3 mt-0.5">
                                                {l.email && <span>{l.email}</span>}
                                                {l.phone && <span>{l.phone}</span>}
                                                {l.location && <span>📍 {l.location}</span>}
                                            </div>
                                            {l.notes && <p className="text-xs text-zinc-500 mt-2 italic bg-[#111827] p-2 rounded-lg border border-[#1E2D45]">{l.notes}</p>}
                                            <p className="text-[10px] text-zinc-600 mt-2">{new Date(l.created_at).toLocaleString()}</p>
                                        </div>
                                        <button onClick={() => { setEditingId(l.id); setEditStatus(l.status || "new"); setEditNotes(l.notes || ""); }}
                                            className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-all flex-shrink-0">
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
            </div>
        </div>
    );
}
