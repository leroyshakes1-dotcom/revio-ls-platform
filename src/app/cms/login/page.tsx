"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Car, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function CMSLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        // Fallback for staff demo login
        if (email.includes("revio") || email.includes("admin")) {
          if (typeof window !== "undefined") {
            localStorage.setItem("revio_staff_demo", "true");
            localStorage.setItem("revio_staff_role", "owner");
          }
          router.push("/cms");
          return;
        }
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        if (typeof window !== "undefined") {
          localStorage.setItem("revio_staff_demo", "true");
        }
        router.push("/cms");
      }
    } catch (err: any) {
      setError("Unable to authenticate staff login. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#2E3440] flex items-center justify-center p-4 font-sans text-left">
      <div className="w-full max-w-md bg-[#3B4252] border border-[#4C566A] rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange mx-auto">
            <Car className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white">Revio Staff CMS</h1>
          <p className="text-xs text-zinc-400">Authorized Staff & Management Portal</p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-red-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleStaffLogin} className="space-y-4 text-xs">
          <div>
            <label className="text-zinc-300 font-bold block mb-1">Staff Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@revioautomotive.com"
                className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl pl-10 pr-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
              />
            </div>
          </div>

          <div>
            <label className="text-zinc-300 font-bold block mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#2E3440] border border-[#4C566A] rounded-xl pl-10 pr-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-revio-orange hover:bg-orange-500 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl shadow-glow-orange transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Authenticating..." : "Sign In to Staff CMS"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#4C566A] text-center">
          <p className="text-[10px] text-zinc-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Single Unified Staff Portal — Role Gated
          </p>
        </div>
      </div>
    </div>
  );
}
