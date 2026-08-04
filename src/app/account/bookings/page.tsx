"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, CheckCircle2, XCircle, Car } from "lucide-react";

export default function AccountBookingsPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<any[]>([]);
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push("/login"); return; }
            const [b, l] = await Promise.all([
                supabase.from("bookings").select("*").eq("email", user.email).order("created_at", { ascending: false }),
                supabase.from("leads").select("*").eq("email", user.email).order("created_at", { ascending: false }),
            ]);
            if (b.data) setBookings(b.data);
            if (l.data) setLeads(l.data);
            setLoading(false);
        }
        load();
    }, [router]);

    const statusIcon = (s: string) => {
        switch (s) {
            case "confirmed": return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
            case "cancelled": return <XCircle className="w-4 h-4 text-red-400" />;
            default: return <Clock className="w-4 h-4 text-yellow-400" />;
        }
    };

    const statusColor = (s: string) =>
        s === "confirmed" || s === "completed" ? "bg-emerald-950 text-emerald-400" :
            s === "cancelled" || s === "lost" ? "bg-red-950 text-red-400" :
                s === "contacted" ? "bg-cyan-950 text-cyan-400" :
                    "bg-yellow-950 text-yellow-400";

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" /></div>;

    const allItems = [
        ...bookings.map(b => ({ ...b, _type: "booking" })),
        ...leads.map(l => ({ ...l, _type: "enquiry" })),
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><Calendar className="w-6 h-6 text-orange-400" /> My Bookings & Enquiries</h1>
                    <p className="text-zinc-400 text-sm">{bookings.length} bookings · {leads.length} enquiries</p>
                </div>
                <Link href="/account" className="text-sm text-orange-400 hover:underline">← Back to Account</Link>
            </div>

            {allItems.length === 0 ? (
                <div className="py-16 text-center bg-surface-card border border-surface-border rounded-3xl">
                    <Calendar className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                    <p className="text-zinc-500 font-bold">No bookings or enquiries yet</p>
                    <p className="text-zinc-600 text-sm mt-1">Book an inspection or test drive to see your history here</p>
                    <div className="flex gap-3 justify-center mt-6">
                        <Link href="/inspection" className="px-5 py-2.5 bg-revio-orange text-white font-bold rounded-xl text-sm hover:bg-orange-500 transition-all">Book Inspection</Link>
                        <Link href="/marketplace" className="px-5 py-2.5 bg-surface-card border border-surface-border text-zinc-300 font-bold rounded-xl text-sm hover:border-orange-500/30 transition-all">Browse Vehicles</Link>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    {allItems.map((item) => (
                        <div key={item.id} className="bg-surface-card border border-surface-border rounded-2xl p-5 flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-orange-500/15 flex items-center justify-center flex-shrink-0">
                                {statusIcon(item.status || "pending")}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <span className="text-xs font-bold uppercase text-orange-400">
                                        {item._type === "booking" ? (item.type || "booking").replace("_", " ") : (item.lead_type || item.source || "enquiry")}
                                    </span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColor(item.status || "pending")}`}>
                                        {item.status || "pending"}
                                    </span>
                                    <span className="text-[10px] text-zinc-600 ml-auto">
                                        {new Date(item.created_at).toLocaleDateString("en-NA", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                </div>
                                {item.vehicle_title && <p className="text-sm font-bold text-white flex items-center gap-1"><Car className="w-3 h-3 text-zinc-500" /> {item.vehicle_title}</p>}
                                {item.preferred_date && <p className="text-xs text-zinc-400 mt-0.5">Preferred date: {item.preferred_date}</p>}
                                {item.notes && <p className="text-xs text-zinc-500 mt-1 italic">{item.notes}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
