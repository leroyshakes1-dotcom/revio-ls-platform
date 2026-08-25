"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Lock, CheckCircle2 } from "lucide-react";

export default function AccountSettingsPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>({});
    const [name, setName] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push("/login"); return; }
            setUser(user);
            const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
            if (p) { setProfile(p); setName(p.full_name || p.name || ""); }
            setLoading(false);
        }
        load();
    }, [router]);

    const handleUpdateProfile = async () => {
        setSaving(true); setError(null);
        const { error: err } = await supabase.from("profiles").upsert({
            id: user.id,
            full_name: name,
            email: user.email,
            role: profile.role || "customer",
            updated_at: new Date().toISOString()
        });
        if (err) setError("Failed to update profile: " + err.message);
        else setSuccess("Profile updated!");
        setTimeout(() => setSuccess(null), 3000); setSaving(false);
    };

    const handleChangePassword = async () => {
        if (!newPassword || newPassword.length < 6) { setError("Password must be at least 6 characters."); return; }
        setSaving(true); setError(null);
        const { error: err } = await supabase.auth.updateUser({ password: newPassword });
        if (err) setError(err.message);
        else { setSuccess("Password changed!"); setNewPassword(""); }
        setTimeout(() => setSuccess(null), 3000); setSaving(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" /></div>;

    return (
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
            {success && <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-xl flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{success}</div>}

            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black text-white">Account Settings</h1>
                <Link href="/account" className="text-sm text-orange-400 hover:underline">← Back</Link>
            </div>

            {error && <div className="p-3 bg-red-950/50 border border-red-700 rounded-xl text-red-400 text-sm">{error}</div>}

            {/* Profile */}
            <div className="bg-surface-card border border-surface-border rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2"><User className="w-5 h-5 text-orange-400" /> Profile</h2>
                <div>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">Display Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm" />
                </div>
                <div>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">Email</label>
                    <input disabled value={user?.email || ""} className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-zinc-500 text-sm cursor-not-allowed" />
                </div>
                <button onClick={handleUpdateProfile} disabled={saving}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                    {saving ? "Saving..." : "Update Profile"}
                </button>
            </div>

            {/* Password */}
            <div className="bg-surface-card border border-surface-border rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2"><Lock className="w-5 h-5 text-orange-400" /> Change Password</h2>
                <div>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={6} placeholder="Minimum 6 characters"
                        className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-3 text-white text-sm" />
                </div>
                <button onClick={handleChangePassword} disabled={saving || !newPassword}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-bold rounded-xl transition-all">
                    {saving ? "Changing..." : "Change Password"}
                </button>
            </div>
        </div>
    );
}
