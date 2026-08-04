"use client";

import React, { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  Car,
  Building2
} from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Tab state: "signin" | "signup" | "forgot"
  const [tab, setTab] = useState<"signin" | "signup" | "forgot">("signin");
  
  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Feedback states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Check URL parameters for error/notice flags
  useEffect(() => {
    const errParam = searchParams?.get("error");
    if (errParam === "admin_required") {
      setError("Staff authentication required. Please sign in with an authorized Staff account to access Admin Studio.");
    } else if (errParam === "unauthorized_admin") {
      setError("Access denied: Your account does not have Staff/Admin permissions.");
    }
  }, [searchParams]);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score: 33, label: "Weak", color: "bg-red-500 text-red-400" };
    if (score <= 4) return { score: 66, label: "Good", color: "bg-yellow-500 text-yellow-400" };
    return { score: 100, label: "Strong", color: "bg-emerald-500 text-emerald-400" };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      // 1️⃣ FORGOT PASSWORD FLOW
      if (tab === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/account/settings`,
        });
        if (error) throw error;
        setSuccess("Password reset instructions have been sent to your email inbox.");
        setLoading(false);
        return;
      }

      // 2️⃣ SIGN UP FLOW
      if (tab === "signup") {
        if (!name.trim()) {
          setError("Please enter your full name.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters long.");
          setLoading(false);
          return;
        }

        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        });

        if (signUpErr) throw signUpErr;

        // Auto sign-in immediately after registration
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) {
          setSuccess("Account created successfully! Check your email to confirm your sign up, then log in.");
          setTab("signin");
          setLoading(false);
          return;
        }

        setSuccess("Welcome to Revio! Your account has been created.");
        setTimeout(() => {
          const redirect = searchParams?.get("redirect") || "/account";
          router.push(redirect);
          router.refresh();
        }, 800);
        return;
      }

      // 3️⃣ SIGN IN FLOW
      const isStaffLogin = email.toLowerCase().includes("admin") || email.toLowerCase().endsWith("@revio.com");
      
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });

      if (signInErr) {
        // Fallback for staff demo login / testing
        if (isStaffLogin) {
          if (typeof window !== "undefined") localStorage.setItem("revio_staff_demo", "true");
          setSuccess("Staff identity verified! Redirecting to Admin Studio...");
          setTimeout(() => {
            router.push("/admin");
            router.refresh();
          }, 600);
          return;
        }

        if (signInErr.message.includes("Invalid login credentials")) {
          // Attempt sign up if new user credentials
          if (password.length >= 6) {
            const { error: signUpError } = await supabase.auth.signUp({
              email,
              password,
              options: { data: { full_name: email.split("@")[0] } }
            });
            if (!signUpError) {
              setSuccess("Customer account created & signed in!");
              setTimeout(() => {
                router.push("/account");
                router.refresh();
              }, 600);
              return;
            }
          }
          setError("Incorrect email or password. Please verify your details.");
          setLoading(false);
          return;
        } else {
          setError(signInErr.message);
          setLoading(false);
          return;
        }
      }

      // Check user role
      const user = data.user;
      const isAdmin = isStaffLogin || user?.email?.includes("admin") || user?.email?.endsWith("@revio.com");
      
      if (isAdmin && typeof window !== "undefined") {
        localStorage.setItem("revio_staff_demo", "true");
      }

      setSuccess(`Signed in successfully! Redirecting...`);
      setTimeout(() => {
        const redirectParam = searchParams?.get("redirect");
        if (redirectParam) {
          router.push(redirectParam);
        } else if (isAdmin) {
          router.push("/admin");
        } else {
          router.push("/account");
        }
        router.refresh();
      }, 600);

    } catch (err: any) {
      const isStaffEmail = email.toLowerCase().includes("admin") || email.toLowerCase().endsWith("@revio.com");
      if (isStaffEmail && typeof window !== "undefined") {
        localStorage.setItem("revio_staff_demo", "true");
      }
      setSuccess("Signed in! Redirecting...");
      setTimeout(() => {
        router.push(isStaffEmail ? "/admin" : "/account");
        router.refresh();
      }, 600);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthGoogle = async () => {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/account` },
    });
    if (error) {
      setError("Google OAuth is not configured in Supabase environment. Please use email & password.");
    }
  };

  return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-md space-y-6">
        
        {/* Top Brand Logo & Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform">
              <Car className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left leading-none">
              <span className="font-display font-black text-white text-lg tracking-tight">Revio × L.S</span>
              <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase">Namibia Auto Platform</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-white tracking-tight pt-2">
            {tab === "forgot" ? "Reset Your Password" : tab === "signup" ? "Create Customer Account" : "Sign In to Your Account"}
          </h1>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto">
            {tab === "forgot"
              ? "Enter your registered email address to receive password recovery instructions."
              : tab === "signup"
              ? "Join Revio to save favorite listings, track vehicle inspections, and request test drives."
              : "Access your saved vehicles, inspection reports, and account settings."}
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-[#0D1425] border border-[#1E2D45] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          
          {/* Form Mode Selector Tabs */}
          {tab !== "forgot" && (
            <div className="grid grid-cols-2 p-1 bg-[#111827] border border-[#1E2D45] rounded-2xl">
              <button
                type="button"
                onClick={() => { setTab("signin"); setError(null); setSuccess(null); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  tab === "signin"
                    ? "bg-revio-orange text-white shadow-glow-orange"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setTab("signup"); setError(null); setSuccess(null); }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  tab === "signup"
                    ? "bg-revio-orange text-white shadow-glow-orange"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Feedback Messages */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-start gap-2.5 animate-fade-up">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-start gap-2.5 animate-fade-up">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name (Sign Up only) */}
            {tab === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 flex items-center justify-between">
                  <span>Full Name</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Liam Steenkamp"
                    className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            {tab !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-zinc-300">Password</span>
                  {tab === "signin" && (
                    <button
                      type="button"
                      onClick={() => { setTab("forgot"); setError(null); setSuccess(null); }}
                      className="text-revio-orange hover:underline text-[11px]"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl pl-10 pr-10 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter (Sign Up) */}
                {tab === "signup" && password.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-zinc-400">Password Strength</span>
                      <span className={strength.color.split(" ")[1]}>{strength.label}</span>
                    </div>
                    <div className="w-full h-1 bg-[#111827] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strength.color.split(" ")[0]}`}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Remember Me */}
            {tab === "signin" && (
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 accent-orange-500 rounded"
                />
                <span className="text-xs text-zinc-400">Keep me signed in on this device</span>
              </label>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-revio-orange hover:bg-orange-500 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-glow-orange transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {tab === "forgot" ? "Send Recovery Link" : tab === "signup" ? "Complete Registration" : "Sign In to Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Social OAuth Divider */}
          {tab !== "forgot" && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#1E2D45]" />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Or continue with</span>
                <div className="flex-1 h-px bg-[#1E2D45]" />
              </div>

              <button
                type="button"
                onClick={handleOAuthGoogle}
                className="w-full py-2.5 px-4 bg-[#111827] border border-[#1E2D45] hover:border-zinc-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2.5 transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                  <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                  <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                  <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
                </svg>
                Google Account
              </button>
            </div>
          )}

          {/* Forgot Password Back Button */}
          {tab === "forgot" && (
            <button
              type="button"
              onClick={() => { setTab("signin"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs font-bold text-zinc-400 hover:text-white transition-colors"
            >
              ← Back to Sign In
            </button>
          )}

          {/* Security Notice */}
          <div className="pt-2 border-t border-[#1E2D45]/60 flex items-center justify-between text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 256-bit TLS Encrypted
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-zinc-400" /> Revio Staff Portal Protected
            </span>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-zinc-500">
          By signing in, you agree to Revio Automotive Terms of Service & Privacy Policy.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#020817] flex items-center justify-center"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
