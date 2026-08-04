"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Upload, Car, DollarSign, Camera, CheckCircle2, ArrowRight } from "lucide-react";

const STEPS = ["Vehicle Info", "Condition & History", "Photos & Pricing", "Submit"];

export default function SellYourVehiclePage() {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        name: "", email: "", phone: "",
        make: "", model: "", year: "", mileage: "", color: "", vin: "", transmission: "Automatic", fuel_type: "Petrol",
        condition: "Good", accident_history: false, service_history: "Full Service History", owners: "1",
        asking_price: "", negotiable: false, description: "",
        location: "Windhoek",
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const f = (k: string) => (val: any) => setForm(p => ({ ...p, [k]: val }));

    const handleFinalSubmit = async () => {
        setLoading(true); setError(null);
        const { error: err } = await supabase.from("leads").insert([{
            name: form.name, email: form.email, phone: form.phone,
            notes: `SELL LISTING REQUEST:\n${form.year} ${form.make} ${form.model}\nMileage: ${form.mileage}km\nPrice: N$${form.asking_price}\nCondition: ${form.condition}\nDescription: ${form.description}`,
            lead_type: "sell_vehicle", source: "sell-page", status: "new",
            location: form.location,
        }]);
        if (err) { setError("Submission failed. Please try again."); setLoading(false); return; }
        setSuccess(true); setLoading(false);
    };

    if (success) return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                <h2 className="text-2xl font-black text-white mb-2">Listing Submitted!</h2>
                <p className="text-zinc-400 mb-6">Our team will review your vehicle and contact you within 24 hours to proceed with the listing.</p>
                <a href="/marketplace" className="px-6 py-3 bg-revio-orange text-white font-bold rounded-xl hover:bg-orange-500 transition-all inline-block">Browse Marketplace</a>
            </div>
        </div>
    );

    const input = (label: string, key: string, type = "text", required = false, placeholder = "") => (
        <div key={key}>
            <label className="text-xs font-bold text-zinc-400 block mb-1">{label}{required ? " *" : ""}</label>
            <input type={type} required={required} value={(form as any)[key] || ""} onChange={e => f(key)(e.target.value)} placeholder={placeholder}
                className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
        </div>
    );

    const sel = (label: string, key: string, opts: string[]) => (
        <div key={key}>
            <label className="text-xs font-bold text-zinc-400 block mb-1">{label}</label>
            <select value={(form as any)[key] || ""} onChange={e => f(key)(e.target.value)} className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm">
                {opts.map(o => <option key={o}>{o}</option>)}
            </select>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
            {/* Header */}
            <div className="text-center">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">Sell with Revio Automotive</span>
                <h1 className="text-3xl font-black text-white mt-2">List Your Vehicle</h1>
                <p className="text-zinc-400 text-sm mt-2">Free listing review. Our team ensures quality before publishing.</p>
            </div>

            {/* Steps */}
            <div className="flex items-center gap-2">
                {STEPS.map((s, i) => (
                    <React.Fragment key={s}>
                        <div className={`flex items-center gap-1.5 text-xs font-bold ${i === step ? "text-orange-400" : i < step ? "text-emerald-400" : "text-zinc-600"}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${i === step ? "bg-orange-500 text-white" : i < step ? "bg-emerald-600 text-white" : "bg-[#1E2D45] text-zinc-500"}`}>
                                {i < step ? "✓" : i + 1}
                            </div>
                            <span className="hidden sm:block">{s}</span>
                        </div>
                        {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? "bg-emerald-600" : "bg-[#1E2D45]"}`} />}
                    </React.Fragment>
                ))}
            </div>

            {/* Step Content */}
            <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-6 space-y-4">
                {error && <div className="p-3 bg-red-950/50 border border-red-700 rounded-xl text-red-400 text-sm">{error}</div>}

                {step === 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <h3 className="sm:col-span-2 text-lg font-bold text-white border-b border-[#1E2D45] pb-3">Your Contact Info</h3>
                        {input("Full Name", "name", "text", true, "Your name")}
                        {input("Email", "email", "email", true, "you@example.com")}
                        {input("Phone", "phone", "tel", true, "+264 81 ...")}
                        <h3 className="sm:col-span-2 text-lg font-bold text-white border-b border-[#1E2D45] pb-3 mt-2">Vehicle Details</h3>
                        {input("Make *", "make", "text", true, "e.g. Toyota")}
                        {input("Model *", "model", "text", true, "e.g. Land Cruiser")}
                        {input("Year *", "year", "number", true, "2020")}
                        {input("Colour", "color", "text", false, "Silver")}
                        {input("VIN", "vin", "text", false, "Optional")}
                        {sel("Transmission", "transmission", ["Automatic", "Manual", "CVT", "DCT"])}
                        {sel("Fuel Type", "fuel_type", ["Petrol", "Diesel", "Hybrid", "Electric"])}
                    </div>
                )}

                {step === 1 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <h3 className="sm:col-span-2 text-lg font-bold text-white border-b border-[#1E2D45] pb-3">Condition & History</h3>
                        {input("Mileage (km)", "mileage", "number", false, "85000")}
                        {sel("Number of Owners", "owners", ["1", "2", "3", "4+"])}
                        {sel("Service History", "service_history", ["Full Service History", "Partial Service History", "No Service History", "Unknown"])}
                        {sel("Overall Condition", "condition", ["Excellent", "Very Good", "Good", "Fair", "Poor"])}
                        <label className="sm:col-span-2 flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={form.accident_history} onChange={e => f("accident_history")(e.target.checked)} className="w-4 h-4 accent-red-500" />
                            <span className="text-sm text-zinc-300">This vehicle has previous accident history</span>
                        </label>
                        {sel("Location", "location", ["Windhoek", "Swakopmund", "Walvis Bay", "Ondangwa", "Oshakati", "Lüderitz", "Other"])}
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-white border-b border-[#1E2D45] pb-3">Pricing & Description</h3>
                        <div>
                            <label className="text-xs font-bold text-zinc-400 block mb-1">Asking Price (N$) *</label>
                            <input required type="number" value={form.asking_price} onChange={e => f("asking_price")(e.target.value)}
                                placeholder="250000" className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm font-mono" />
                        </div>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={form.negotiable} onChange={e => f("negotiable")(e.target.checked)} className="w-4 h-4 accent-orange-500" />
                            <span className="text-sm text-zinc-300">Price is negotiable</span>
                        </label>
                        <div>
                            <label className="text-xs font-bold text-zinc-400 block mb-1">Vehicle Description *</label>
                            <textarea required rows={5} value={form.description} onChange={e => f("description")(e.target.value)}
                                placeholder="Describe your vehicle — unique features, recent maintenance, why you're selling..."
                                className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm resize-none" />
                        </div>
                        <div className="p-4 border-2 border-dashed border-[#1E2D45] rounded-xl text-center">
                            <Camera className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                            <p className="text-sm font-bold text-zinc-400">Photo Upload</p>
                            <p className="text-xs text-zinc-600 mt-1">Our team will contact you to collect high-quality photos after reviewing your submission</p>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-white">Review Your Submission</h3>
                        <div className="space-y-2 text-sm">
                            {[["Vehicle", `${form.year} ${form.make} ${form.model}`], ["Mileage", `${form.mileage} km`], ["Condition", form.condition], ["Asking Price", `N$ ${Number(form.asking_price || 0).toLocaleString()}`], ["Contact", `${form.name} · ${form.phone}`], ["Location", form.location]].map(([k, v]) => (
                                <div key={k} className="flex justify-between p-3 bg-[#111827] rounded-xl border border-[#1E2D45]">
                                    <span className="text-zinc-500 font-medium">{k}</span>
                                    <span className="text-white font-bold">{v || "—"}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-zinc-500">By submitting, Revio will review your listing before publishing. You'll be contacted within 24 hours.</p>
                    </div>
                )}
            </div>

            {/* Nav Buttons */}
            <div className="flex justify-between">
                {step > 0 ? (
                    <button onClick={() => setStep(s => s - 1)} className="px-6 py-3 bg-[#0D1425] border border-[#1E2D45] text-zinc-300 font-bold rounded-xl hover:border-orange-500/30 transition-all">
                        ← Back
                    </button>
                ) : <div />}
                {step < STEPS.length - 1 ? (
                    <button onClick={() => setStep(s => s + 1)} className="px-6 py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl flex items-center gap-2 transition-all">
                        Continue <ArrowRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button onClick={handleFinalSubmit} disabled={loading} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                        {loading ? "Submitting..." : "Submit Listing"}
                    </button>
                )}
            </div>
        </div>
    );
}
