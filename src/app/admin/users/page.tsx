"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, Shield, Ban } from "lucide-react";

const ROLE_OPTIONS = ["customer", "dealer", "inspector", "admin"];

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        async function load() {
            const { data } = await supabase.from("profiles").select("*").order("email");
            if (data) setUsers(data);
            setLoading(false);
        }
        load();
    }, []);

    const updateRole = async (id: string, role: string) => {
        await supabase.from("profiles").update({ role }).eq("id", id);
        setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    };

    const safeUsers = Array.isArray(users) ? users : [];
    const filtered = safeUsers.filter(u => !search ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-black text-white">User Management</h1>
                <p className="text-zinc-400 text-sm">{safeUsers.length} registered users</p>
            </div>

            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
                className="w-full max-w-sm bg-[#0D1425] border border-[#1E2D45] rounded-xl px-4 py-2.5 text-white text-sm" />

            <div className="bg-[#0D1425] border border-[#1E2D45] rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#1E2D45] text-zinc-500 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Role</th>
                            <th className="px-4 py-3">Change Role</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2D45]">
                        {loading ? (
                            <tr><td colSpan={3} className="text-center py-12 text-zinc-500">Loading users...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan={3} className="text-center py-12 text-zinc-500">
                                No profiles found. Users must sign in first before appearing here.
                            </td></tr>
                        ) : filtered.map((u) => (
                            <tr key={u.id} className="hover:bg-white/3 transition-colors">
                                <td className="px-4 py-3">
                                    <p className="font-bold text-white">{u.name || "—"}</p>
                                    <p className="text-xs text-zinc-500">{u.email || u.id}</p>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${u.role === "admin" ? "bg-orange-950 text-orange-400" : u.role === "dealer" ? "bg-blue-950 text-blue-400" : "bg-zinc-800 text-zinc-400"}`}>
                                        {u.role || "customer"}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <select value={u.role || "customer"} onChange={e => updateRole(u.id, e.target.value)}
                                        className="bg-[#111827] border border-[#1E2D45] rounded-lg px-3 py-1.5 text-sm text-white">
                                        {ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-5 bg-orange-950/20 border border-orange-500/20 rounded-2xl text-sm text-orange-300">
                <Shield className="w-4 h-4 inline mr-2" />
                <strong>Note:</strong> Profiles are created automatically when users first sign in. If a user is not listed, they haven't logged in yet. To manually create users, visit your Supabase Dashboard → Authentication → Users.
            </div>
        </div>
    );
}
