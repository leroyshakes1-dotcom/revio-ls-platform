"use client";

import React from "react";
import { Settings, Database, Mail, Globe, Shield } from "lucide-react";

export default function AdminSettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-black text-white">Platform Settings</h1>
                <p className="text-zinc-400 text-sm">Configuration and environment settings.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { icon: <Database className="w-6 h-6" />, title: "Database", desc: "Manage Supabase connection, run migrations, and view storage usage.", link: "https://supabase.com/dashboard", color: "emerald" },
                    { icon: <Shield className="w-6 h-6" />, title: "Authentication", desc: "Configure login providers, email templates, and session policies.", link: "https://supabase.com/dashboard", color: "blue" },
                    { icon: <Mail className="w-6 h-6" />, title: "Email & Notifications", desc: "Set up transactional emails, notification preferences, and SMTP.", link: "#", color: "purple" },
                    { icon: <Globe className="w-6 h-6" />, title: "Deployment", desc: "Deploy to Vercel, manage domains, and view build logs.", link: "https://vercel.com/dashboard", color: "orange" },
                ].map((s) => {
                    const colorMap: Record<string, string> = {
                        emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
                        blue: "bg-blue-500/15 text-blue-400 border-blue-500/25",
                        purple: "bg-purple-500/15 text-purple-400 border-purple-500/25",
                        orange: "bg-orange-500/15 text-orange-400 border-orange-500/25",
                    };
                    return (
                        <a key={s.title} href={s.link} target="_blank" rel="noopener noreferrer"
                            className="p-6 bg-[#0D1425] border border-[#1E2D45] rounded-2xl hover:border-orange-500/30 transition-all group">
                            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${colorMap[s.color]}`}>{s.icon}</div>
                            <h3 className="text-base font-bold text-white group-hover:text-orange-400 transition-colors">{s.title}</h3>
                            <p className="text-xs text-zinc-500 mt-1">{s.desc}</p>
                        </a>
                    );
                })}
            </div>

            <div className="p-5 bg-[#0D1425] border border-[#1E2D45] rounded-2xl space-y-3">
                <h3 className="text-sm font-bold text-white">Environment Variables</h3>
                <p className="text-xs text-zinc-500">These are managed via your <code className="text-orange-400">.env.local</code> file and Vercel dashboard.</p>
                <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between p-2 bg-[#111827] rounded-lg border border-[#1E2D45]">
                        <span className="text-zinc-400">NEXT_PUBLIC_SUPABASE_URL</span>
                        <span className="text-emerald-400">✓ SET</span>
                    </div>
                    <div className="flex justify-between p-2 bg-[#111827] rounded-lg border border-[#1E2D45]">
                        <span className="text-zinc-400">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
                        <span className="text-emerald-400">✓ SET</span>
                    </div>
                </div>
            </div>

            <div className="p-5 bg-orange-950/20 border border-orange-500/20 rounded-2xl text-sm text-orange-300">
                <Settings className="w-4 h-4 inline mr-2" />
                <strong>Note:</strong> Most platform settings are managed through the Supabase Dashboard and Vercel Dashboard.
                Links above will take you directly to the relevant configuration pages.
            </div>
        </div>
    );
}
