"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Award, Users, ShieldCheck, ArrowRight, Star } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AboutPage() {
    const [team, setTeam] = useState<Array<{ name: string; role: string; image: string }>>([]);
    const [content, setContent] = useState<Record<string, string>>({});

    useEffect(() => {
        supabase.from("cms_content").select("*").then(({ data }) => {
            if (data) {
                const map: Record<string, any> = {};
                data.forEach((r: any) => { map[r.key] = r.value; });
                if (map.about_description) setContent(c => ({ ...c, about_description: typeof map.about_description === "string" ? map.about_description : "" }));
                if (map.team && Array.isArray(map.team)) setTeam(map.team);
            }
        });
    }, []);

    const values = [
        { icon: <ShieldCheck className="w-6 h-6" />, title: "Trust & Transparency", desc: "Every vehicle is independently inspected. No hidden surprises." },
        { icon: <Award className="w-6 h-6" />, title: "Industry Expertise", desc: "Over 15 years of automotive experience in the Namibian market." },
        { icon: <Users className="w-6 h-6" />, title: "Customer First", desc: "Personalized service from sourcing to delivery." },
        { icon: <Star className="w-6 h-6" />, title: "Quality Guarantee", desc: "Revio Deal Score™ ensures every purchase is a smart decision." },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left">
            {/* Hero */}
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-surface-card to-orange-950/30 border border-orange-500/30 shadow-2xl space-y-4">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">About Revio Automotive</span>
                <h1 className="text-3xl sm:text-5xl font-black text-white">
                    NAMIBIA&apos;S TRUSTED AUTOMOTIVE PARTNER
                </h1>
                <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
                    {content.about_description || "Revio Automotive is Namibia's premier independent vehicle inspection, sourcing, and marketplace platform. We combine professional 150-point inspections with transparent market data to help buyers and sellers make confident decisions."}
                </p>
            </div>

            {/* Values */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {values.map((v) => (
                    <div key={v.title} className="p-6 bg-surface-card border border-surface-border rounded-2xl space-y-3">
                        <div className="w-12 h-12 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center">{v.icon}</div>
                        <h3 className="text-base font-bold text-white">{v.title}</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">{v.desc}</p>
                    </div>
                ))}
            </div>

            {/* Stats */}
            <div className="p-8 rounded-3xl bg-surface-card border border-surface-border grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {[
                    { stat: "500+", label: "Vehicles Inspected" },
                    { stat: "150", label: "Point Inspection" },
                    { stat: "5+", label: "Years in Business" },
                    { stat: "98%", label: "Customer Satisfaction" },
                ].map((s) => (
                    <div key={s.label}>
                        <p className="text-3xl font-black text-orange-400">{s.stat}</p>
                        <p className="text-xs text-zinc-500 mt-1 font-medium">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Team */}
            {team.length > 0 && (
                <div className="space-y-6">
                    <h2 className="text-2xl font-black text-white">Our Team</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {team.map((m, i) => (
                            <div key={i} className="p-5 bg-surface-card border border-surface-border rounded-2xl flex items-center gap-4">
                                {m.image ? (
                                    <img src={m.image} alt={m.name} className="w-14 h-14 rounded-xl object-cover" />
                                ) : (
                                    <div className="w-14 h-14 rounded-xl bg-orange-500/15 flex items-center justify-center text-orange-400 font-black text-lg">
                                        {m.name?.charAt(0) || "?"}
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-white text-sm">{m.name}</p>
                                    <p className="text-xs text-zinc-500">{m.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CTA */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-revio-orange/20 to-orange-900/20 border border-revio-orange/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                    <h3 className="text-xl font-black text-white mb-1">Ready to Get Started?</h3>
                    <p className="text-sm text-zinc-400">Book an inspection, browse our marketplace, or sell your vehicle today.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/marketplace" className="px-5 py-3 bg-revio-orange hover:bg-orange-500 text-white font-bold rounded-xl transition-all">Browse Vehicles</Link>
                    <Link href="/contact" className="px-5 py-3 bg-surface-card border border-surface-border text-zinc-300 font-bold rounded-xl hover:border-orange-500/30 transition-all">Contact Us</Link>
                </div>
            </div>
        </div>
    );
}
