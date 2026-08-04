"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";

const CMS_KEYS = [
    { key: "hero_title", label: "Homepage Hero Title", type: "text" },
    { key: "hero_subtitle", label: "Homepage Hero Subtitle", type: "text" },
    { key: "hero_cta", label: "Homepage CTA Button Text", type: "text" },
    { key: "about_description", label: "About Page Description", type: "textarea" },
    { key: "phone_number", label: "Contact Phone Number", type: "text" },
    { key: "email_address", label: "Contact Email", type: "text" },
    { key: "operating_hours", label: "Operating Hours", type: "text" },
    { key: "address", label: "Physical Address", type: "text" },
    { key: "google_maps_embed", label: "Google Maps Embed URL", type: "text" },
];

export default function AdminContentPage() {
    const [content, setContent] = useState<Record<string, string>>({});
    const [faqs, setFaqs] = useState<Array<{ q: string; a: string }>>([]);
    const [team, setTeam] = useState<Array<{ name: string; role: string; image: string }>>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [tab, setTab] = useState<"general" | "faqs" | "team">("general");

    useEffect(() => {
        async function load() {
            const { data } = await supabase.from("cms_content").select("*");
            if (data) {
                const map: Record<string, any> = {};
                data.forEach((row: any) => { map[row.key] = row.value; });
                setContent(Object.fromEntries(CMS_KEYS.map(k => [k.key, typeof map[k.key] === "string" ? map[k.key] : (map[k.key]?.text || "")])));
                if (map["faqs"] && Array.isArray(map["faqs"])) setFaqs(map["faqs"]);
                if (map["team"] && Array.isArray(map["team"])) setTeam(map["team"]);
            }
            setLoading(false);
        }
        load();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        // Upsert each key
        for (const k of CMS_KEYS) {
            await supabase.from("cms_content").upsert({ key: k.key, value: content[k.key] || "", updated_at: new Date().toISOString() }, { onConflict: "key" });
        }
        // Save FAQs and team as JSON
        await supabase.from("cms_content").upsert({ key: "faqs", value: faqs as any, updated_at: new Date().toISOString() }, { onConflict: "key" });
        await supabase.from("cms_content").upsert({ key: "team", value: team as any, updated_at: new Date().toISOString() }, { onConflict: "key" });
        setSuccess("All content saved!"); setSaving(false);
        setTimeout(() => setSuccess(null), 3000);
    };

    const f = (key: string, val: string) => setContent(p => ({ ...p, [key]: val }));

    if (loading) return <div className="py-20 text-center text-zinc-500">Loading CMS content...</div>;

    return (
        <div className="space-y-6">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white">CMS Content Manager</h1>
                    <p className="text-zinc-400 text-sm">Edit website content without changing code.</p>
                </div>
                <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                    <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save All Changes"}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-[#1E2D45] pb-0">
                {(["general", "faqs", "team"] as const).map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`px-5 py-2.5 text-sm font-bold border-b-2 capitalize transition-all ${tab === t ? "border-orange-500 text-orange-400" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}>
                        {t === "faqs" ? "FAQs" : t}
                    </button>
                ))}
            </div>

            {tab === "general" && (
                <div className="space-y-4">
                    {CMS_KEYS.map((k) => (
                        <div key={k.key} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5">
                            <label className="text-xs font-bold text-zinc-400 block mb-2 uppercase tracking-wider">{k.label}</label>
                            {k.type === "textarea" ? (
                                <textarea rows={4} value={content[k.key] || ""} onChange={e => f(k.key, e.target.value)}
                                    className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm resize-none" />
                            ) : (
                                <input type="text" value={content[k.key] || ""} onChange={e => f(k.key, e.target.value)}
                                    className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            )}
                        </div>
                    ))}
                </div>
            )}

            {tab === "faqs" && (
                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <div key={i} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-orange-400">FAQ #{i + 1}</span>
                                <button onClick={() => setFaqs(p => p.filter((_, j) => j !== i))} className="text-red-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                            </div>
                            <input placeholder="Question" value={faq.q} onChange={e => setFaqs(p => p.map((f, j) => j === i ? { ...f, q: e.target.value } : f))}
                                className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            <textarea placeholder="Answer" rows={2} value={faq.a} onChange={e => setFaqs(p => p.map((f, j) => j === i ? { ...f, a: e.target.value } : f))}
                                className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm resize-none" />
                        </div>
                    ))}
                    <button onClick={() => setFaqs(p => [...p, { q: "", a: "" }])} className="flex items-center gap-2 px-4 py-2.5 bg-[#0D1425] border border-dashed border-[#1E2D45] text-zinc-400 hover:text-orange-400 hover:border-orange-500/40 rounded-xl text-sm font-bold transition-all">
                        <Plus className="w-4 h-4" /> Add FAQ
                    </button>
                </div>
            )}

            {tab === "team" && (
                <div className="space-y-4">
                    {team.map((member, i) => (
                        <div key={i} className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input placeholder="Name" value={member.name} onChange={e => setTeam(p => p.map((m, j) => j === i ? { ...m, name: e.target.value } : m))}
                                className="bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            <input placeholder="Role/Title" value={member.role} onChange={e => setTeam(p => p.map((m, j) => j === i ? { ...m, role: e.target.value } : m))}
                                className="bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                            <div className="flex gap-2">
                                <input placeholder="Photo URL" value={member.image} onChange={e => setTeam(p => p.map((m, j) => j === i ? { ...m, image: e.target.value } : m))}
                                    className="flex-1 bg-[#111827] border border-[#1E2D45] rounded-xl p-3 text-white text-sm" />
                                <button onClick={() => setTeam(p => p.filter((_, j) => j !== i))} className="text-red-500 hover:text-red-400 p-2"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                    <button onClick={() => setTeam(p => [...p, { name: "", role: "", image: "" }])} className="flex items-center gap-2 px-4 py-2.5 bg-[#0D1425] border border-dashed border-[#1E2D45] text-zinc-400 hover:text-orange-400 hover:border-orange-500/40 rounded-xl text-sm font-bold transition-all">
                        <Plus className="w-4 h-4" /> Add Team Member
                    </button>
                </div>
            )}
        </div>
    );
}
