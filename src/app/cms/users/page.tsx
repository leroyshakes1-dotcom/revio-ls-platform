"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, ShieldCheck, Search, CheckCircle2, UserCheck, AlertCircle } from "lucide-react";

export default function CMSUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) console.error(error);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateRole = async (id: string, newRole: string) => {
    setUpdatingId(id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", id);

      if (error) throw error;
      setUsers(users.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      alert(`User role updated to "${newRole}" successfully!`);
    } catch (err: any) {
      alert("Error updating role: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = users.filter(
    (u) =>
      (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.role || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-revio-orange" /> Staff & User Access Management
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage staff user roles, permissions, and administrative access.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search by name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400">Loading staff profiles...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No registered user profiles found in the database.
        </div>
      ) : (
        <div className="bg-[#3B4252] border border-[#4C566A] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#2E3440] text-zinc-400 font-bold border-b border-[#4C566A]">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Role Badge</th>
                  <th className="p-4 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4C566A] text-zinc-200">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-[#434C5E]/50">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-revio-orange flex-shrink-0" />
                      <div>
                        <p>{user.full_name || user.name || "Unnamed User"}</p>
                        <p className="text-[10px] text-zinc-400 font-mono font-normal">{user.id}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <p>{user.email || "—"}</p>
                      <p className="text-[10px] text-zinc-400">{user.phone || ""}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        user.role === "admin"
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : user.role === "staff"
                          ? "bg-revio-orange/10 text-revio-orange border-revio-orange/20"
                          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                      }`}>
                        {user.role || "customer"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        disabled={updatingId === user.id}
                        value={user.role || "customer"}
                        onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                        className="px-3 py-1.5 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                      >
                        <option value="customer">Customer</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin / Owner</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
