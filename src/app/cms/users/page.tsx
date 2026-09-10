"use client";

import React, { useEffect, useState } from "react";
import { cmsUsers } from "@/lib/cms-client";
import {
  Users,
  ShieldCheck,
  Search,
  CheckCircle2,
  UserCheck,
  UserPlus,
  Trash2,
  Key,
  Mail,
  Shield,
  Briefcase,
  Wrench,
  PenTool,
  Info,
} from "lucide-react";

const ROLE_INFO = [
  {
    role: "owner",
    title: "Platform Superadmin",
    desc: "Unrestricted access across all financial, user management, and system settings.",
    badgeClass: "bg-red-500/20 text-red-400 border-red-500/40",
    icon: <Shield className="w-3.5 h-3.5 text-red-400" />,
  },
  {
    role: "admin",
    title: "Operations Admin",
    desc: "Full operational authority over vehicle inventory, leads, bookings, dealers, and advice.",
    badgeClass: "bg-orange-500/20 text-orange-400 border-orange-500/40",
    icon: <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />,
  },
  {
    role: "editor",
    title: "L.S Editorial Manager",
    desc: "Curates L.S Performance video road tests, telemetry scoring, and automotive advice articles.",
    badgeClass: "bg-purple-500/20 text-purple-400 border-purple-500/40",
    icon: <PenTool className="w-3.5 h-3.5 text-purple-400" />,
  },
  {
    role: "sales",
    title: "Sales & Inventory Specialist",
    desc: "Manages customer valuation requests, buyer leads, test drive bookings, and marketplace listings.",
    badgeClass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    icon: <Briefcase className="w-3.5 h-3.5 text-emerald-400" />,
  },
  {
    role: "inspector",
    title: "Diagnostic Master Inspector",
    desc: "Conducts 150-point vehicle inspections, uploads condition scores, and manages inspection appointments.",
    badgeClass: "bg-cyan-500/20 text-cyan-400 border-cyan-500/40",
    icon: <Wrench className="w-3.5 h-3.5 text-cyan-400" />,
  },
];

export default function CMSUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [inviteForm, setInviteForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "sales",
  });

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    const res = await cmsUsers.list();
    setUsers(Array.isArray(res.data) ? res.data : []);
    if (res.error) console.error("Error loading staff users:", res.error);
    setLoading(false);
  }

  const handleUpdateRole = async (id: string, newRole: string) => {
    setUpdatingId(id);
    const res = await cmsUsers.updateRole(id, newRole);
    if (res.error) {
      alert("Error updating role: " + res.error);
    } else {
      setUsers(users.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      alert(`Staff role updated to "${newRole}" successfully across profiles and staff_users.`);
    }
    setUpdatingId(null);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    const res = await cmsUsers.create(inviteForm);
    if (res.error) {
      alert("Error creating staff account: " + res.error);
      setCreating(false);
      return;
    }

    alert(`Staff account for ${inviteForm.email} created successfully with role '${inviteForm.role}'!`);
    setInviteModalOpen(false);
    setInviteForm({ full_name: "", email: "", password: "", role: "sales" });
    await loadUsers();
    setCreating(false);
  };

  const handleDeleteUser = async (id: string, email: string) => {
    if (!confirm(`Are you sure you want to remove staff access for ${email}?`)) return;
    const res = await cmsUsers.delete(id);
    if (res.error) {
      alert("Error removing staff access: " + res.error);
      return;
    }
    setUsers(users.filter((u) => u.id !== id));
    alert("Staff access removed successfully.");
  };

  const filtered = users.filter(
    (u) =>
      (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.role || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans text-zinc-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3748] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
            <Users className="w-6 h-6 text-revio-orange" /> Staff & Role Permission Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Assign staff roles, invite team members, and manage access to vehicle listings, customer leads, and editorial content.
          </p>
        </div>

        <button
          onClick={() => setInviteModalOpen(true)}
          className="px-5 py-2.5 btn-revio text-white font-black font-heading uppercase text-xs rounded-xl shadow-ambient-glow flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Add / Invite Staff Member
        </button>
      </div>

      {/* Role Hierarchy Quick Reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {ROLE_INFO.map((r) => (
          <div key={r.role} className="p-3.5 rounded-2xl bg-[#1E2530] border border-[#2D3748] space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border flex items-center gap-1 ${r.badgeClass}`}>
                {r.icon} {r.role}
              </span>
            </div>
            <h4 className="text-xs font-bold text-white font-heading">{r.title}</h4>
            <p className="text-[10px] text-zinc-400 leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search staff by name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-[#1E2530] border border-[#2D3748] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange font-medium"
        />
      </div>

      {/* Staff Table */}
      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading staff directory...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#1E2530] rounded-2xl border border-[#2D3748]">
          No staff users found matching your search.
        </div>
      ) : (
        <div className="bg-[#1E2530] border border-[#2D3748] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#141923] text-zinc-400 font-bold border-b border-[#2D3748] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Staff Member</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Current Role</th>
                  <th className="p-4">Assigned Permissions</th>
                  <th className="p-4 text-right">Change Role</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2D3748] text-zinc-200">
                {filtered.map((user) => {
                  const roleObj = ROLE_INFO.find((r) => r.role === user.role) || ROLE_INFO[3];

                  return (
                    <tr key={user.id} className="hover:bg-[#252E3D]/50 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange font-black text-xs">
                          {(user.full_name || user.email || "S")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white">{user.full_name || "Staff Member"}</p>
                          <p className="text-[10px] text-zinc-500 font-mono">{user.id.substring(0, 18)}...</p>
                        </div>
                      </td>

                      <td className="p-4 text-zinc-300 font-medium">
                        {user.email || "—"}
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border inline-flex items-center gap-1 ${roleObj.badgeClass}`}>
                          {roleObj.icon} {user.role || "sales"}
                        </span>
                      </td>

                      <td className="p-4 text-[11px] text-zinc-400 max-w-xs">
                        {roleObj.desc}
                      </td>

                      <td className="p-4 text-right">
                        <select
                          disabled={updatingId === user.id}
                          value={user.role || "sales"}
                          onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                          className="px-3 py-1.5 bg-[#12161F] border border-[#2D3748] rounded-xl text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                        >
                          <option value="owner">Superadmin (owner)</option>
                          <option value="admin">Operations Admin (admin)</option>
                          <option value="editor">L.S Editorial (editor)</option>
                          <option value="sales">Sales & Inventory (sales)</option>
                          <option value="inspector">Diagnostic Inspector (inspector)</option>
                        </select>
                      </td>

                      <td className="p-4 text-right">
                        {user.role !== "owner" && (
                          <button
                            onClick={() => handleDeleteUser(user.id, user.email)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors cursor-pointer"
                            title="Remove staff access"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#1E2530] border border-[#2D3748] rounded-3xl p-6 sm:p-8 relative space-y-4 text-left shadow-2xl">
            <button
              onClick={() => setInviteModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg cursor-pointer"
            >
              ✕
            </button>

            <div>
              <h3 className="text-xl font-black text-white font-heading uppercase flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-revio-orange" /> Create Staff Account
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Creates an authenticated Supabase account and grants access to the Revio CMS.
              </p>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Patrick Ileka"
                  value={inviteForm.full_name}
                  onChange={(e) => setInviteForm({ ...inviteForm, full_name: e.target.value })}
                  className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-2.5 text-white font-medium focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Staff Email Address *</label>
                <input
                  required
                  type="email"
                  placeholder="e.g. staff@revioautomotive.com"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-2.5 text-white font-medium focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Temporary Initial Password *</label>
                <input
                  required
                  type="password"
                  placeholder="At least 8 characters..."
                  minLength={8}
                  value={inviteForm.password}
                  onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
                  className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-2.5 text-white font-medium focus:outline-none focus:border-revio-orange"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Assigned Role *</label>
                <select
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                  className="w-full bg-[#12161F] border border-[#2D3748] rounded-xl p-2.5 text-white font-medium focus:outline-none focus:border-revio-orange cursor-pointer"
                >
                  <option value="sales">Sales & Inventory (Vehicle listings, leads, valuations)</option>
                  <option value="editor">L.S Editorial (Video reviews, telemetry, advice articles)</option>
                  <option value="inspector">Diagnostic Inspector (150-point inspections, scorecards)</option>
                  <option value="admin">Operations Admin (Full operational control)</option>
                  <option value="owner">Platform Superadmin (Unrestricted access)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#2D3748]">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#12161F] text-zinc-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 btn-revio text-white font-extrabold rounded-xl shadow-ambient-glow cursor-pointer"
                >
                  {creating ? "Creating Account..." : "Create Staff User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
