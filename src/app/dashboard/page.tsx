"use client";

import React, { useState, useEffect } from "react";
import { LayoutDashboard, Car, Calendar, Users, Edit3, Trash2, CheckCircle2, TrendingUp, Plus, DollarSign } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatCurrency } from "@/lib/utils";

type RoleMode = "admin" | "dealer" | "inspector" | "customer";

export default function DashboardPage() {
  const [role, setRole] = useState<RoleMode>("customer");
  const [userEmail, setUserEmail] = useState<string>("");

  // Data States
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Listing States
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [dealership, setDealership] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || "");

        // Let's fallback auto-assigning admin if it's the admin@revio.com email for ease of demo
        if (user.email?.includes("admin")) {
          setRole("admin");
        } else {
          const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
          if (profile) setRole(profile.role as RoleMode);
        }
      }

      // Fetch tables
      const [vRes, lRes] = await Promise.all([
        supabase.from("vehicles").select("*").order("created_at", { ascending: false }),
        supabase.from("leads").select("*").order("created_at", { ascending: false })
      ]);

      if (vRes.data) setVehicles(vRes.data);
      if (lRes.data) setLeads(lRes.data);
      setLoading(false);
    }
    loadDashboard();
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPrice) return;

    const newCar = {
      title: newTitle,
      price: Number(newPrice),
      market_price: Number(newPrice) + 10000,
      drivetrain: "AWD",
      body_type: "SUV",
      horsepower: 300,
      dealership: dealership || "Revio Official",
      condition_badge: "Gold",
    };

    const { error } = await supabase.from("vehicles").insert([newCar]);
    if (error) {
      alert("Error adding vehicle: " + error.message);
    } else {
      alert("Vehicle added successfully!");
      setNewTitle(""); setNewPrice(""); setDealership("");
      // Reload
      const vRes = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
      if (vRes.data) setVehicles(vRes.data);
    }
  };

  const deleteVehicle = async (id: string) => {
    if (!confirm("Delete this vehicle permanently?")) return;
    await supabase.from("vehicles").delete().eq("id", id);
    setVehicles(vehicles.filter((v) => v.id !== id));
  };

  if (loading) {
    return <div className="p-20 text-center text-zinc-400">Loading your Revio Studio Dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-surface-card border border-surface-border shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block">
            Revio Studio Workspace
          </span>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-orange-400" />
            {role.toUpperCase()} DASHBOARD
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Logged in as {userEmail}</p>
        </div>
      </div>

      {role === "admin" ? (
        <div className="space-y-8 animate-fade-up">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-400">Total Active Inventory</span>
              <p className="text-2xl font-black text-white">{vehicles.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-400">Total Active Leads</span>
              <p className="text-2xl font-black text-emerald-400">{leads.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Leads Viewer */}
            <div className="bg-surface-card rounded-3xl border border-surface-border p-6 font-sans">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-400" /> Recent Bookings & Leads
              </h3>
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {leads.length === 0 ? <p className="text-zinc-500 italic">No bookings yet.</p> : null}
                {leads.map((l) => (
                  <div key={l.id} className="p-4 bg-surface-raised border border-zinc-800 rounded-2xl">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white">{l.name}</h4>
                      <span className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-full">{l.lead_type}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-1">Email: {l.email}</p>
                    <p className="text-xs text-zinc-400 mb-3">Phone: {l.phone}</p>
                    {l.notes && <p className="text-sm bg-[#020817] p-2 rounded-lg border border-zinc-800">{l.notes}</p>}
                    <span className="text-[10px] text-zinc-500 mt-2 block">{new Date(l.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Vehicle Management */}
            <div className="bg-surface-card rounded-3xl border border-surface-border p-6 shadow-xl space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-400" /> Create New Listing
              </h3>

              <form onSubmit={handleAddVehicle} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-zinc-400">Vehicle Title</label>
                  <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} type="text" className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-2.5 text-white" />
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-400">Asking Price (N$)</label>
                  <input required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} type="number" className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-2.5 text-white font-mono" />
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-400">Dealership Group</label>
                  <input value={dealership} onChange={(e) => setDealership(e.target.value)} type="text" placeholder="e.g. Pupkewitz Motors" className="w-full bg-surface-raised border border-zinc-700 rounded-xl p-2.5 text-white" />
                </div>
                <button type="submit" className="w-full py-3 bg-revio-orange hover:bg-orange-500 text-white font-bold rounded-xl active:scale-95 transition-all">
                  Publish to Marketplace
                </button>
              </form>

              <hr className="border-zinc-800 my-4" />

              <h4 className="text-sm font-bold text-zinc-300">Manage Inventory</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {vehicles.map((v) => (
                  <div key={v.id} className="flex items-center justify-between bg-surface-raised p-3 rounded-xl border border-zinc-800">
                    <div>
                      <p className="text-sm font-bold text-white">{v.title}</p>
                      <p className="text-xs text-orange-400">{formatCurrency(v.price)}</p>
                    </div>
                    <button onClick={() => deleteVehicle(v.id)} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center p-20 bg-surface-card rounded-3xl border border-surface-border">
          <p className="text-zinc-500 mb-4">You are logged in as a Customer.</p>
          <p className="text-sm text-zinc-400">To access the full Revio Studio, your account must be granted "Admin" access. For demonstration purposes, you can create a new user account with "admin" in the email address to automatically bypass this restriction.</p>
        </div>
      )}
    </div>
  );
}
