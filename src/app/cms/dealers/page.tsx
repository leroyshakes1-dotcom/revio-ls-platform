"use client";

import React, { useEffect, useState } from "react";
import { getDealers } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, Plus, Building2, MapPin, Phone, Mail, Edit3, Trash2, ExternalLink } from "lucide-react";

export default function CMSDealersPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    city: "Windhoek",
    contact_name: "Sales Manager",
    phone: "+264 61 123 4567",
    email: "sales@dealer.com.na",
  });

  useEffect(() => {
    loadDealers();
  }, []);

  async function loadDealers() {
    setLoading(true);
    let dbDealers: any[] = [];
    try {
      const data = await getDealers();
      if (Array.isArray(data)) dbDealers = data;
    } catch {}

    let localDealers: any[] = [];
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("revio_custom_dealers");
        if (stored) localDealers = JSON.parse(stored);
      } catch {}
    }

    const merged = [...localDealers, ...dbDealers];
    const unique = merged.filter((item, idx, self) => idx === self.findIndex((t) => (t.slug || t.id) === (item.slug || item.id)));
    setDealers(unique);
    setLoading(false);
  }

  const openNew = () => {
    setFormData({
      company_name: "",
      city: "Windhoek",
      contact_name: "Sales Manager",
      phone: "+264 61 123 4567",
      email: "sales@dealer.com.na",
    });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (d: any) => {
    setFormData({
      company_name: d.company_name || "",
      city: d.city || d.location || "Windhoek",
      contact_name: d.contact_name || "Sales Manager",
      phone: d.phone || "",
      email: d.email || "",
    });
    setEditId(d.id);
    setModalOpen(true);
  };

  const handleSaveDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const slug = formData.company_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const id = `dealer-${Date.now()}`;
    const newDealer = {
      id,
      ...formData,
      slug,
      verified: true,
      status: "active",
    };

    try {
      if (editId) {
        const updatePayload = {
          ...formData,
          slug,
          verified: true,
          status: "active",
        };
        const { error } = await supabase.from("dealers").update(updatePayload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("dealers").insert([newDealer]);
        if (error) throw error;
      }
    } catch (err: any) {
      console.warn("Supabase dealer insert warning:", err);
      alert("Error saving dealer profile: " + (err.message || "Unknown error"));
      setSaving(false);
      return;
    }

    // Always update local state and localStorage fallback
    const updated = editId
      ? dealers.map((d) => ((d.slug === editId || d.id === editId) ? { ...d, ...newDealer } : d))
      : [newDealer, ...dealers];

    setDealers(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("revio_custom_dealers", JSON.stringify(updated));
      } catch {}
    }

    setModalOpen(false);
    setSaving(false);
    alert(editId ? "Dealer profile updated!" : "Verified Dealer Account Created!");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this dealer storefront profile?")) return;
    try {
      const { error } = await supabase.from("dealers").delete().eq("id", id);
      if (error) throw error;
    } catch (err: any) {
      alert("Error deleting dealer: " + err.message);
      return;
    }

    const updated = dealers.filter((d) => d.id !== id);
    setDealers(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("revio_custom_dealers", JSON.stringify(updated));
      } catch {}
    }
  };

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-revio-orange" /> Verified Dealer Accounts
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage Namibian dealer profile storefronts, partner accreditation, and contact details.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Verified Dealer
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading dealer storefronts...</div>
      ) : (!Array.isArray(dealers) || dealers.length === 0) ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No dealer accounts found. Click "Add Verified Dealer" to add partner dealerships!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dealers.map((d) => (
            <div key={d.id || d.slug} className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-3 flex flex-col justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange flex-shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{d?.company_name || "Dealership"}</h4>
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Revio Verified Partner
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-300 pt-2 border-t border-[#4C566A]">
                  <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-revio-orange" /> {d?.city || d?.location || "Windhoek"}, Namibia</p>
                  <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-revio-orange" /> {d?.phone || "N/A"}</p>
                  <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-revio-orange" /> {d?.email || "N/A"}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#4C566A] flex items-center justify-between">
                <a
                  href={`/dealers/${d.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-revio-orange font-bold hover:underline flex items-center gap-1"
                >
                  View Public Storefront <ExternalLink className="w-3 h-3" />
                </a>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(d)}
                    className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(d.id)}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Dealer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 relative space-y-4 text-left">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-black text-white">{editId ? "Edit Dealership Profile" : "Add Verified Dealership"}</h3>
            <form onSubmit={handleSaveDealer} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Company Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Indongo Toyota Windhoek"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">City / Location</label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                >
                  <option value="Windhoek">Windhoek</option>
                  <option value="Swakopmund">Swakopmund</option>
                  <option value="Walvis Bay">Walvis Bay</option>
                  <option value="Ondangwa">Ondangwa</option>
                  <option value="Keetmanshoop">Keetmanshoop</option>
                </select>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Contact Phone</label>
                <input
                  required
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-[#4C566A]">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-[#2E3440] text-zinc-300 font-bold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange">
                  {saving ? "Saving..." : editId ? "Save Changes" : "Create Dealer Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
