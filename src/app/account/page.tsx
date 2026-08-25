"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Car, Heart, Calendar, Settings, LogOut, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AccountPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>({});
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAccount() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push("/login"); return; }
            setUser(user);
            const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
            if (p) setProfile(p);
            const { data: leads } = await supabase.from("leads").select("*").eq("email", user.email).order("created_at", { ascending: false });
            if (leads) setBookings(leads);
            setLoading(false);
        }
        loadAccount();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/");
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            {/* Header */}
            <div className="p-6 bg-surface-card border border-surface-border rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-revio-orange/20 border border-revio-orange/40 flex items-center justify-center text-revio-orange">
                        <User className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-white">{profile?.full_name || profile?.name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "My Account"}</h1>
                        <p className="text-sm text-zinc-400">{user?.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold capitalize">
                            {profile?.role || "Customer"}
                        </span>
                    </div>
                </div>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-all text-sm font-bold">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { icon: <Heart className="w-5 h-5" />, label: "Saved Vehicles", href: "/account/saved" },
                    { icon: <Calendar className="w-5 h-5" />, label: "My Bookings", href: "/account/bookings" },
                    { icon: <Car className="w-5 h-5" />, label: "Sell a Vehicle", href: "/sell" },
                    { icon: <Settings className="w-5 h-5" />, label: "Settings", href: "/account/settings" },
                ].map((item) => (
                    <Link key={item.href} href={item.href}
                        className="p-4 bg-surface-card border border-surface-border hover:border-revio-orange/40 rounded-2xl flex flex-col items-center gap-2 text-center group transition-all">
                        <span className="text-orange-400 group-hover:scale-110 transition-transform">{item.icon}</span>
                        <span className="text-xs font-bold text-zinc-300">{item.label}</span>
                    </Link>
                ))}
            </div>

            {/* Recent Enquiries / Bookings */}
            <div className="bg-surface-card border border-surface-border rounded-3xl p-6">
                <h2 className="text-lg font-black text-white mb-5 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-orange-400" /> My Enquiries & Bookings
                </h2>
                {bookings.length === 0 ? (
                    <div className="py-12 text-center">
                        <ShieldCheck className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                        <p className="text-zinc-500 font-medium">No enquiries yet</p>
                        <Link href="/marketplace" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-revio-orange hover:underline">
                            Browse Vehicles <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookings.map((b) => (
                            <div key={b.id} className="flex items-start justify-between p-4 bg-surface-raised border border-zinc-800 rounded-2xl">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold text-orange-400 uppercase">{b.lead_type || b.source || "Enquiry"}</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${b.status === "new" ? "bg-blue-950 border-blue-700 text-blue-400" : "bg-emerald-950 border-emerald-700 text-emerald-400"}`}>
                                            {b.status || "pending"}
                                        </span>
                                    </div>
                                    <p className="text-sm text-white">{b.notes || "No notes"}</p>
                                    <p className="text-xs text-zinc-500 mt-1">{new Date(b.created_at).toLocaleDateString("en-NA", { day: "numeric", month: "long", year: "numeric" })}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
