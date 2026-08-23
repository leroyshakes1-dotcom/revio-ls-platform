"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, Send, ArrowRight } from "lucide-react";
import ConsentCheckbox from "@/components/legal/ConsentCheckbox";

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
    const [consent, setConsent] = useState(true);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!consent) {
            setError("Please consent to our privacy policy to submit.");
            return;
        }
        setLoading(true); setError(null);
        
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    phone: form.phone || "+264 81 684 3094",
                    subject: form.subject || "General Enquiry",
                    message: `[Subject: ${form.subject || "General Enquiry"}] ${form.message}`
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to submit form");
            }

            setSuccess(true);
            setForm({ name: "", email: "", phone: "", subject: "", message: "" });
        } catch (err: any) {
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-left font-sans">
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
                        { icon: <Clock className="w-5 h-5" />, label: "Operating Hours", value: "Mon–Thu: 8:00 AM – 5:00 PM · Fri: 8:00 AM – 5:00 PM (Closed Friday Sunset & all day Saturday for Sabbath Observance) · Sun: 9:00 AM – 2:00 PM" },
                    ].map((item) => (
                        <div key={item.label} className="p-5 bg-surface-card border border-surface-border rounded-2xl flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center flex-shrink-0">
                                {item.icon}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-zinc-500 uppercase mb-0.5">{item.label}</p>
                                <p className="text-sm text-white font-semibold leading-relaxed">{item.value}</p>
                            </div>
                        </div>
                    ))}

                    <div className="p-5 bg-surface-card border border-surface-border rounded-2xl space-y-3">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Quick Navigation</p>
                        {[
                            { label: "Book 150-Pt Inspection", href: "/inspection" },
                            { label: "Browse Marketplace", href: "/marketplace" },
                            { label: "Vehicle Finance Calculator", href: "/finance" },
                            { label: "Sell Your Car (2 Min)", href: "/sell" },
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
                <div className="lg:col-span-2 bg-surface-card border border-surface-border rounded-3xl p-8 shadow-2xl">
                    <h2 className="text-xl font-black text-white mb-6">Send Us a Direct Message</h2>
                    {success ? (
                        <div className="p-8 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl text-center space-y-3">
                            <p className="text-emerald-400 font-bold text-xl">Message Sent Successfully!</p>
                            <p className="text-zinc-300 text-xs">Our vehicle advisory desk in Windhoek will contact you promptly.</p>
                            <button
                                onClick={() => setSuccess(false)}
                                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                            >
                                Send Another Message
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-red-400 text-xs font-bold">{error}</div>}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Full Name *</label>
                                    <input 
                                        required 
                                        value={form.name} 
                                        onChange={e => setForm({ ...form, name: e.target.value })} 
                                        className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange text-sm" 
                                        placeholder="Your full name" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Email Address *</label>
                                    <input 
                                        required 
                                        type="email" 
                                        value={form.email} 
                                        onChange={e => setForm({ ...form, email: e.target.value })} 
                                        className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange text-sm" 
                                        placeholder="you@example.com" 
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Phone / WhatsApp *</label>
                                    <input 
                                        required
                                        value={form.phone} 
                                        onChange={e => setForm({ ...form, phone: e.target.value })} 
                                        className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange text-sm" 
                                        placeholder="+264 81 123 4567" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Subject *</label>
                                    <select 
                                        required 
                                        value={form.subject} 
                                        onChange={e => setForm({ ...form, subject: e.target.value })} 
                                        className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-bold focus:outline-none focus:border-revio-orange text-sm"
                                    >
                                        <option value="">Select a topic</option>
                                        <option>Vehicle Enquiry & Purchase</option>
                                        <option>150-Point Inspection Booking</option>
                                        <option>Finance Pre-Approval</option>
                                        <option>Sell My Vehicle (Valuation)</option>
                                        <option>Dealership Partnership</option>
                                        <option>General Support</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-zinc-300 block mb-1.5">Message * (Minimum 10 characters)</label>
                                <textarea 
                                    required 
                                    minLength={10} 
                                    rows={4} 
                                    value={form.message} 
                                    onChange={e => setForm({ ...form, message: e.target.value })} 
                                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-revio-orange text-sm resize-none" 
                                    placeholder="Please describe what vehicle or service you are interested in..." 
                                />
                            </div>

                            <ConsentCheckbox checked={consent} onChange={setConsent} />

                            <button 
                                type="submit" 
                                disabled={loading} 
                                className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-black text-xs rounded-xl shadow-ambient-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Send className="w-4 h-4" /> {loading ? "Sending Message..." : "Send Message to Revio"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
