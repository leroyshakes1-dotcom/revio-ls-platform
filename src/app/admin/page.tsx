"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Car, Users, Calendar, TrendingUp, ArrowUpRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
    const [stats, setStats] = useState({ vehicles: 0, leads: 0, bookings: 0, users: 0 });
    const [recentLeads, setRecentLeads] = useState<any[]>([]);
    const [recentBookings, setRecentBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const [v, l, b] = await Promise.all([
                supabase.from("vehicles").select("id", { count: "exact" }),
                supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(5),
                supabase.from("bookings").select("*").order("created_at", { ascending: false }).limit(5),
            ]);
            setStats(prev => ({ ...prev, vehicles: v.count || 0, leads: l.data?.length || 0 }));
            if (l.data) setRecentLeads(l.data);
            if (b.data) setRecentBookings(b.data);
            setLoading(false);
        }
        load();
    }, []);

    const statCards = [
        { label: "Total Vehicles", value: stats.vehicles, icon: <Car className="w-6 h-6" />, color: "orange", href: "/admin/vehicles" },
        { label: "Active Leads", value: stats.leads, icon: <Users className="w-6 h-6" />, color: "cyan", href: "/admin/leads" },
        { label: "Bookings", value: stats.bookings, icon: <Calendar className="w-6 h-6" />, color: "emerald", href: "/admin/bookings" },
        { label: "Platform Health", value: "Active", icon: <TrendingUp className="w-6 h-6" />, color: "purple", href: "/" },
    ];

    const colorMap: Record<string, string> = {
        orange: "bg-orange-500/15 text-orange-400 border-orange-500/25",
        cyan: "bg-cyan-500/15 text-cyan-400 border-cyan-500/25",
        emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        purple: "bg-purple-500/15 text-purple-400 border-purple-500/25",
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-black text-white">Revio Studio</h1>
                <p className="text-zinc-400 text-sm mt-1">Platform analytics and quick access to all management tools.</p>
            </div>

            {/* Stat grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((s) => (
                    <Link key={s.label} href={s.href}
                        className="p-5 bg-[#0D1425] border border-[#1E2D45] rounded-2xl hover:border-orange-500/30 transition-all group">
                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${colorMap[s.color]}`}>
                            {s.icon}
                        </div>
                        <p className="text-2xl font-black text-white">{loading ? "—" : s.value}</p>
                        <p className="text-xs text-zinc-500 mt-0.5 font-medium">{s.label}</p>
                        <ArrowUpRight className="w-4 h-4 text-zinc-700 group-hover:text-orange-400 mt-2 transition-colors" />
                    </Link>
                ))}
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { label: "Add Vehicle", href: "/admin/vehicles?action=new" },
                        { label: "View Bookings", href: "/admin/bookings" },
                        { label: "View Leads", href: "/admin/leads" },
                        { label: "Manage Content", href: "/admin/content" },
                    ].map((a) => (
                        <Link key={a.label} href={a.href}
                            className="p-4 bg-[#0D1425] border border-[#1E2D45] hover:border-orange-500/40 rounded-2xl text-sm font-bold text-zinc-300 hover:text-orange-400 transition-all text-center">
                            {a.label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Leads */}
                <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-base font-bold text-white">Recent Leads</h2>
                        <Link href="/admin/leads" className="text-xs text-orange-400 hover:underline">View all</Link>
                    </div>
                    {recentLeads.length === 0 ? (
                        <div className="py-8 text-center text-zinc-600">No leads yet</div>
                    ) : (
                        <div className="space-y-3">
                            {recentLeads.map((l) => (
                                <div key={l.id} className="flex items-start justify-between p-3 bg-[#111827] rounded-xl border border-[#1E2D45]">
                                    <div>
                                        <p className="text-sm font-bold text-white">{l.name}</p>
                                        <p className="text-xs text-zinc-500">{l.email || l.phone} · {l.lead_type || l.source || "enquiry"}</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${l.status === "new" ? "bg-blue-950 text-blue-400" : "bg-emerald-950 text-emerald-400"}`}>
                                        {l.status || "new"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Bookings */}
                <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-base font-bold text-white">Recent Bookings</h2>
                        <Link href="/admin/bookings" className="text-xs text-orange-400 hover:underline">View all</Link>
                    </div>
                    {recentBookings.length === 0 ? (
                        <div className="py-8 text-center text-zinc-600">No bookings yet</div>
                    ) : (
                        <div className="space-y-3">
                            {recentBookings.map((b) => (
                                <div key={b.id} className="flex items-start justify-between p-3 bg-[#111827] rounded-xl border border-[#1E2D45]">
                                    <div>
                                        <p className="text-sm font-bold text-white">{b.name}</p>
                                        <p className="text-xs text-zinc-500">{b.type} · {b.preferred_date || "No date"}</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.status === "confirmed" ? "bg-emerald-950 text-emerald-400" :
                                            b.status === "cancelled" ? "bg-red-950 text-red-400" :
                                                "bg-yellow-950 text-yellow-400"
                                        }`}>{b.status || "pending"}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
