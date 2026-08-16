"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, Send, ArrowRight } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

import { notifyOwner } from "@/lib/ownerNotifications";

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); setError(null);
        
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    phone: form.phone || "+264 81 684 3094",
                    subject: form.subject,
                    message: form.message
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to submit form");
            }

            await notifyOwner({
                name: form.name,
                email: form.email,
                phone: form.phone || "+264 81 684 3094",
                type: "consultation",
                notes: `Subject: ${form.subject}\n\n${form.message}`
            });
            setSuccess(true);
            setForm({ name: "", email: "", phone: "", subject: "", message: "" });
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left">
            {/* Header */}
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-surface-card to-orange-950/30 border border-orange-500/30 shadow-2xl space-y-3">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">Get In Touch</span>
                <h1 className="text-3xl sm:text-5xl font-black text-white">CONTACT REVIO AUTOMOTIVE</h1>
                <p className="text-sm text-zinc-300 max-w-xl">Reach our expert team for vehicle enquiries, inspection bookings, or general questions.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Contact Info */}
                <div className="space-y-4">
                    {[
                        { icon: <MapPin className="w-5 h-5" />, label: "Head Office", value: "Windhoek, Namibia" },
                        { icon: <Phone className="w-5 h-5" />, label: "Phone", value: "+264 81 684 3094" },
                        { icon: <Mail className="w-5 h-5" />, label: "Email", value: "revioautomotivecc@gmail.com" },
                        { icon: <Clock className="w-5 h-5" />, label: "Hours", value: "Mon–Fri 8am–6pm · Sat 9am–2pm" },
                    ].map((item) => (
                        <div key={item.label} className="p-5 bg-surface-card border border-surface-border rounded-2xl flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center flex-shrink-0">
                                {item.icon}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-zinc-500 uppercase mb-0.5">{item.label}</p>
                                <p className="text-sm text-white font-semibold">{item.value}</p>
                            </div>
                        </div>
                    ))}

                    <div className="p-5 bg-surface-card border border-surface-border rounded-2xl space-y-3">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Quick Links</p>
                        {[
                            { label: "Book Inspection", href: "/inspection" },
                            { label: "Book Test Drive", href: "/marketplace" },
                            { label: "Vehicle Finance", href: "/finance" },
                            { label: "Sell Your Car", href: "/sell" },
                        ].map((link) => (
                            <Link key={link.href} href={link.href}
                                className="flex items-center justify-between py-2 border-b border-surface-border last:border-0 text-sm text-zinc-300 hover:text-revio-orange transition-colors group">
                                {link.label}
                                <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-revio-orange transition-colors" />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-2 bg-surface-card border border-surface-border rounded-3xl p-8">
                    <h2 className="text-xl font-black text-white mb-6">Send Us a Message</h2>
                    {success ? (
                        <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl text-center">
                            <p className="text-emerald-400 font-bold text-lg mb-2">Message Sent!</p>
                            <p className="text-zinc-400 text-sm">Our team will get back to you within 24 hours.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-red-400 text-sm">{error}</div>}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1.5">Full Name *</label>
                                    <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm" placeholder="Your name" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1.5">Email Address *</label>
                                    <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm" placeholder="you@example.com" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1.5">Phone Number</label>
                                    <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm" placeholder="+264 81 ..." />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-400 block mb-1.5">Subject *</label>
                                    <select required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm">
                                        <option value="">Select a topic</option>
                                        <option>Vehicle Enquiry</option>
                                        <option>Inspection Booking</option>
                                        <option>Finance Application</option>
                                        <option>Sell My Vehicle</option>
                                        <option>General Enquiry</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-400 block mb-1.5">Message *</label>
                                <textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm resize-none" placeholder="Tell us how we can help..." />
                            </div>
                            <button type="submit" disabled={loading}
                                className="w-full py-3.5 bg-revio-orange hover:bg-orange-500 disabled:opacity-60 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95">
                                {loading ? "Sending..." : <><Send className="w-4 h-4" /> Send Message</>}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
