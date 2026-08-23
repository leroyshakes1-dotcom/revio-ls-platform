"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getVehicles } from "@/lib/data";
import { ShieldCheck, Plus, Pencil, CheckCircle2, X, AlertTriangle, Search, FileText, Check, Car, Trash2 } from "lucide-react";

import { SAMPLE_INSPECTIONS } from "@/data/inspections";

const EMPTY_INSPECTION = {
  vehicle_id: "",
  inspector_name: "Revio Certified Master Inspector",
  overall_score: 96,
  exterior_score: 96,
  interior_score: 95,
  mechanical_score: 97,
  paint_thickness_avg: 112,
  diagnostic_codes: "OBD-II Clean — Zero Active Fault Codes",
  notes: "Vehicle passed all 150-Point Diagnostic Checks including brake pad thickness, tire tread depth, battery health, and frame alignment.",
  status: "completed",
};

export default function CMSInspectionsPage() {
  const [inspections, setInspections] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY_INSPECTION);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [iRes, vData] = await Promise.all([
        supabase.from("inspections").select("*").order("created_at", { ascending: false }),
        getVehicles(),
      ]);

      const dbInspections = iRes.data && Array.isArray(iRes.data) ? iRes.data : [];
      const vList = Array.isArray(vData) ? vData : [];
      setVehicles(vList);

      // Format sample inspections as fallback
      const samples = Object.entries(SAMPLE_INSPECTIONS).map(([vId, s]) => ({
        id: s.id || `insp-${vId}`,
        vehicle_id: s.vehicleId || vId,
        inspector_name: s.inspectorName || "Herman van Zyl (Revio Master Inspector #04)",
        overall_score: s.overallScore || 96,
        exterior_score: 96,
        interior_score: 95,
        mechanical_score: 97,
        paint_thickness_avg: 112,
        diagnostic_codes: "OBD-II Clean — Zero Fault Codes",
        notes: "Vehicle passed all 150-Point Diagnostic Checks.",
        status: "completed",
        created_at: new Date().toISOString()
      }));

      // Combine db with samples (unique by vehicle_id or id)
      const combined = [...dbInspections, ...samples];
      const unique = combined.filter((item, idx, self) => idx === self.findIndex((t) => t.vehicle_id === item.vehicle_id));
      setInspections(unique);
    } catch (err) {
      console.error("Error loading inspections data:", err);
    } finally {
      setLoading(false);
    }
  }

  const openNew = () => {
    const firstVehId = vehicles.length > 0 ? vehicles[0].id : "";
    setForm({ ...EMPTY_INSPECTION, vehicle_id: firstVehId });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (r: any) => {
    setForm({
      ...r,
      overall_score: Number(r.overall_score || 95),
      exterior_score: Number(r.exterior_score || 96),
      interior_score: Number(r.interior_score || 94),
      mechanical_score: Number(r.mechanical_score || 95),
      paint_thickness_avg: Number(r.paint_thickness_avg || 110),
      diagnostic_codes: r.diagnostic_codes || "OBD-II Clean",
      notes: r.notes || "",
      status: r.status || "completed",
    });
    setEditId(r.id);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      overall_score: Number(form.overall_score) || 95,
      exterior_score: Number(form.exterior_score) || 96,
      interior_score: Number(form.interior_score) || 94,
      mechanical_score: Number(form.mechanical_score) || 95,
      paint_thickness_avg: Number(form.paint_thickness_avg) || 110,
    };

    try {
      if (editId) {
        const { error } = await supabase.from("inspections").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const inspectionId = `insp-${Date.now()}`;
        const { error } = await supabase.from("inspections").insert([{ ...payload, id: inspectionId }]);
        if (error) throw error;
      }

      // Update vehicles.inspectionScore in Supabase
      if (form.vehicle_id) {
        const { error: vError } = await supabase
          .from("vehicles")
          .update({ inspection_score: payload.overall_score })
          .eq("id", form.vehicle_id);
        if (vError) throw vError;
      }

      alert(editId ? "150-Point Inspection Report updated!" : "150-Point Inspection Report created!");
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      alert("Error saving inspection report: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this inspection report?")) return;
    try {
      const { error } = await supabase.from("inspections").delete().eq("id", id);
      if (error) throw error;
      setInspections(inspections.filter((i) => i.id !== id));
      alert("Inspection report deleted successfully.");
    } catch (err: any) {
      alert("Error deleting inspection report: " + err.message);
    }
  };

  const getVehicleTitle = (vid: string) => {
    const found = vehicles.find((v) => v.id === vid);
    return found ? found.title || `${found.year} ${found.make} ${found.model}` : vid || "Unlinked Vehicle";
  };

  const safeInspections = Array.isArray(inspections) ? inspections : [];
  const filtered = safeInspections.filter(
    (i) =>
      getVehicleTitle(i.vehicle_id).toLowerCase().includes(search.toLowerCase()) ||
      (i.inspector_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (i.diagnostic_codes || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#4C566A] pb-5">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-revio-orange" /> 150-Point Inspection Creator
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Generate digital diagnostic reports and link certified inspection scores to marketplace vehicles.</p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-glow-orange flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Report
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search inspection reports by vehicle or inspector..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-xs text-white focus:outline-none focus:border-revio-orange"
        />
      </div>

      {loading ? (
        <div className="p-12 text-center text-zinc-400 font-bold">Loading 150-Point inspection reports...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-zinc-400 bg-[#2E3440] rounded-2xl border border-[#4C566A]">
          No inspection reports found. Click "Create New Report" to generate a digital 150-point diagnostic checklist!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((insp) => (
            <div key={insp.id} className="bg-[#2E3440] border border-[#4C566A] rounded-2xl p-5 space-y-3 flex flex-col justify-between hover:border-revio-orange/40 transition-all">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    insp.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    insp.status === "failed" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                    "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {insp.status || "completed"}
                  </span>
                  <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    {insp.overall_score || 95}/100 Score
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Car className="w-4 h-4 text-revio-orange flex-shrink-0" />
                    <span>{getVehicleTitle(insp.vehicle_id)}</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Inspector: {insp.inspector_name || "Revio Technician"} · {insp.created_at ? new Date(insp.created_at).toLocaleDateString() : ""}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#3B4252] border border-[#4C566A] text-center text-xs">
                  <div>
                    <span className="text-[9px] text-zinc-400 block font-bold uppercase">Mechanical</span>
                    <span className="font-extrabold text-white">{insp.mechanical_score || 95}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 block font-bold uppercase">Exterior</span>
                    <span className="font-extrabold text-white">{insp.exterior_score || 96}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 block font-bold uppercase">Interior</span>
                    <span className="font-extrabold text-white">{insp.interior_score || 94}%</span>
                  </div>
                </div>

                {insp.diagnostic_codes && (
                  <p className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5 flex-shrink-0" /> {insp.diagnostic_codes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#4C566A] flex items-center justify-end gap-2">
                <button
                  onClick={() => openEdit(insp)}
                  className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Checklist
                </button>
                <button
                  onClick={() => handleDelete(insp.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── CREATE / EDIT MODAL ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-bold text-lg">
              ✕
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-revio-orange text-xs font-extrabold uppercase">
                <ShieldCheck className="w-4 h-4" /> 150-Point Certification Engine
              </div>
              <h3 className="text-xl font-black text-white">
                {editId ? "Edit Diagnostic Report" : "Generate 150-Point Inspection Report"}
              </h3>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="text-zinc-300 font-bold block mb-1">Target Vehicle</label>
                <select
                  required
                  value={form.vehicle_id}
                  onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold cursor-pointer"
                >
                  <option value="">-- Select Inventory Vehicle --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.title || `${v.year} ${v.make} ${v.model}`} (ID: {v.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Inspector Name</label>
                  <input
                    type="text"
                    required
                    value={form.inspector_name}
                    onChange={(e) => setForm({ ...form, inspector_name: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Inspection Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white cursor-pointer"
                  >
                    <option value="completed">Completed (Passed 150-Pt)</option>
                    <option value="in_progress">In Progress</option>
                    <option value="pending">Pending Inspection</option>
                    <option value="failed">Failed Verification</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Overall Score</label>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    required
                    value={form.overall_score}
                    onChange={(e) => setForm({ ...form, overall_score: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Mechanical %</label>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    required
                    value={form.mechanical_score}
                    onChange={(e) => setForm({ ...form, mechanical_score: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Exterior %</label>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    required
                    value={form.exterior_score}
                    onChange={(e) => setForm({ ...form, exterior_score: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-zinc-300 font-bold block mb-1">Interior %</label>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    required
                    value={form.interior_score}
                    onChange={(e) => setForm({ ...form, interior_score: Number(e.target.value) })}
                    className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">OBD-II Diagnostic Scan & Codes</label>
                <input
                  type="text"
                  value={form.diagnostic_codes}
                  onChange={(e) => setForm({ ...form, diagnostic_codes: e.target.value })}
                  placeholder="e.g. OBD-II Clean — Zero Active Fault Codes"
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold block mb-1">Inspector Notes & Summary</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#4C566A]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#2E3440] text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange flex items-center gap-2"
                >
                  {saving ? "Saving Report..." : "Save 150-Point Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
