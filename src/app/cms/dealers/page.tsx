"use client";

import React, { useEffect, useState } from "react";
import { getDealers } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, Plus, Building2, MapPin, Phone, Mail } from "lucide-react";

export default function CMSDealersPage() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    city: "Windhoek",
    contact_name: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    loadDealers();
  }, []);

  async function loadDealers() {
    setLoading(true);
    const data = await getDealers();
    setDealers(data);
    setLoading(false);
  }

  const handleAddDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = formData.company_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newDealer = {
      ...formData,
      slug,
      verified: true,
    };
    try {
      await supabase.from("dealers").insert([newDealer]);
      setDealers([...dealers, newDealer]);
      setModalOpen(false);
      alert("Verified Dealer Account Created!");
    } catch (err: any) {
      alert("Error adding dealer: " + err.message);
    }
  };

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white">Verified Dealer Accounts</h1>
          <p className="text-xs text-zinc-400">Manage dealer profile storefronts and listing permissions</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Verified Dealer
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-zinc-400 py-10 text-center">Loading dealer storefronts...</p>
      ) : (!Array.isArray(dealers) || dealers.length === 0) ? (
        <p className="text-xs text-zinc-400 py-10 text-center">No dealers found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dealers.map((d) => (
            <div key={d.id || d.slug} className="p-5 rounded-2xl bg-[#3B4252] border border-[#4C566A] space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-revio-orange/15 border border-revio-orange/30 flex items-center justify-center text-revio-orange flex-shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{d?.company_name || 'Unknown'}</h4>
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Revio Verified Partner
                  </span>
                </div>
              </div>
              <div className="space-y-1 text-xs text-zinc-300 pt-2 border-t border-[#4C566A]">
                <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-revio-orange" /> {d?.city || 'N/A'}, Namibia</p>
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-revio-orange" /> {d?.phone || 'N/A'}</p>
                <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-revio-orange" /> {d?.email || 'N/A'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Dealer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 relative space-y-4 text-left">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold">✕</button>
            <h3 className="text-lg font-black text-white">Add Verified Dealership</h3>
            <form onSubmit={handleAddDealer} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Company Name</label>
                <input required type="text" placeholder="e.g. M&Z Motors Mercedes" value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">City Location</label>
                <input required type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Phone Number</label>
                <input required type="tel" placeholder="+264 61 ..." value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Email Address</label>
                <input required type="email" placeholder="sales@dealer.com.na" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white" />
              </div>
              <button type="submit" className="w-full py-3 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange">Create Dealer Account</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
