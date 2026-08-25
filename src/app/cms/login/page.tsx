"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Lock, KeyRound, Mail, ShieldCheck, ArrowRight, Car, AlertCircle, CheckCircle2 } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams?.get("redirect") || "/cms";

  const [authMode, setAuthMode] = useState<"passcode" | "email">("passcode");
  const [passcode, setPasscode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/staff-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid staff passcode.");
      }

      const { session } = data;
      if (session?.access_token && !session.access_token.startsWith("revio_staff_token_")) {
        try {
          await supabase.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          });
        } catch {}
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("revio_staff_demo", "true");
        localStorage.setItem("revio_staff_role", "staff");
        localStorage.setItem("revio_staff_email", "staff@revioautomotive.com");
        document.cookie = "revio_staff_session=true; path=/; max-age=604800; SameSite=Lax";
      }
      setSuccess("Staff Passcode Verified! Redirecting...");
      setTimeout(() => {
        window.location.href = redirectPath;
      }, 400);
    } catch (err: any) {
      setError(err.message || "Invalid Staff Passcode. Please check your credentials or contact system admin.");
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (data?.user) {
        // Verify user role in public.profiles
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();

        const role = profile?.role || "staff";
        if (typeof window !== "undefined") {
          localStorage.removeItem("revio_staff_demo");
          localStorage.setItem("revio_staff_role", role);
          localStorage.setItem("revio_staff_email", data.user.email || email);
        }
        setSuccess("Signed in successfully! Redirecting...");
        setTimeout(() => {
          router.push(redirectPath);
        }, 600);
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Please verify your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#2E3440] flex items-center justify-center p-4 font-sans text-left">
      <div className="w-full max-w-md bg-[#3B4252] border border-[#4C566A] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-revio-gradient flex items-center justify-center text-white mx-auto shadow-glow-orange border border-white/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white">Staff CMS Control Hub</h1>
          <p className="text-xs text-zinc-400">Restricted Portal — Authorized Revio & L.S Staff Only</p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#2E3440] rounded-xl border border-[#4C566A] text-xs font-bold">
          <button
            type="button"
            onClick={() => { setAuthMode("passcode"); setError(null); }}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              authMode === "passcode"
                ? "bg-revio-orange text-white shadow-glow-orange"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Quick Passcode
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode("email"); setError(null); }}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              authMode === "email"
                ? "bg-revio-orange text-white shadow-glow-orange"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Email & Password
          </button>
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Passcode Form */}
        {authMode === "passcode" && (
          <form onSubmit={handlePasscodeLogin} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-zinc-300 font-bold block">Staff Master Passcode</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  placeholder="Enter staff passcode..."
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#2E3440] border border-[#4C566A] rounded-xl text-white font-mono text-sm placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
              <p className="text-[10px] text-zinc-400 pt-1">
                Enter your assigned staff passcode to sign in.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Access Staff Control Hub <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        )}

        {/* Email & Password Form */}
        {authMode === "email" && (
          <form onSubmit={handleEmailLogin} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-zinc-300 font-bold block">Staff Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  placeholder="revioautomotivecc@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#2E3440] border border-[#4C566A] rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-300 font-bold block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#2E3440] border border-[#4C566A] rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-revio-orange hover:bg-orange-500 text-white font-extrabold rounded-xl shadow-glow-orange transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Sign In with Account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        )}

        <div className="pt-2 text-center border-t border-[#4C566A]">
          <a
            href="/"
            className="text-xs text-zinc-400 hover:text-white font-bold flex items-center justify-center gap-1.5"
          >
            <Car className="w-3.5 h-3.5 text-revio-orange" /> Return to Public Website
          </a>
        </div>
      </div>
    </div>
  );
}

export default function CMSLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#2E3440] flex items-center justify-center p-4">
          <div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
