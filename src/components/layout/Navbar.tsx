"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, ShieldCheck, Search, Menu, X, Phone, ChevronDown,
  Flame, UserCheck, DollarSign, GitCompare, LayoutDashboard, User
} from "lucide-react";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        const adminCheck = user.email?.includes("admin");
        setIsAdmin(!!adminCheck);
        supabase.from("profiles").select("role").eq("id", user.id).single()
          .then(({ data }) => { if (data?.role === "admin") setIsAdmin(true); });
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const navLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/ls-performance", label: "L.S Reviews" },
    { href: "/compare", label: "Compare" },
    { href: "/finance", label: "Finance" },
    { href: "/advice", label: "Buying Advice" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      {/* ── TOP BAR ── */}
      <div className="bg-revio-orange text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="font-medium opacity-90 hidden sm:block">
            Your Trusted Vehicle Buying and Selling Partner — Namibia
          </span>
          <div className="flex items-center gap-5 ml-auto">
            <a href="tel:+264612805500" className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <Phone className="w-3 h-3" /> +264 61 280 5500
            </a>
            <button onClick={() => setConsultationOpen(true)} className="flex items-center gap-1.5 font-bold text-white hover:underline">
              <UserCheck className="w-3 h-3" /> Free Consultation
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN HEADER ── */}
      <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? "bg-surface-card/95 backdrop-blur-xl border-b border-surface-border shadow-card" : "bg-surface-raised border-b border-surface-border"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ── LOGO ── */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform">
                <Car className="w-5 h-5" />
              </div>
              <div className="flex flex-col leading-tight">
                <div className="flex items-center gap-1">
                  <span className="font-display font-bold text-white text-base tracking-tight">Revio</span>
                  <span className="text-slate-600 mx-0.5">|</span>
                  <span className="font-display font-bold text-ls-red text-base tracking-tight">L.S Performance</span>
                </div>
                <span className="text-[9px] font-semibold text-slate-500 tracking-widest uppercase">Namibia&apos;s Premier Auto Ecosystem</span>
              </div>
            </Link>

            {/* ── DESKTOP NAV ── */}
            <nav className="hidden xl:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${isActive(link.href) ? "text-revio-orange bg-revio-orange/10" : "text-slate-400 hover:text-slate-100 hover:bg-surface-overlay"}`}>
                  {link.label}
                </Link>
              ))}

              {/* Services Dropdown */}
              <div className="relative" onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
                <button className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold text-slate-400 hover:text-slate-100 hover:bg-surface-overlay transition-all">
                  Services <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-1 w-56 bg-surface-overlay border border-surface-border rounded-xl shadow-card-hover p-2 z-50">
                    <Link href="/inspection" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-revio-orange/10 hover:text-revio-orange font-medium transition-colors">
                      <ShieldCheck className="w-4 h-4 text-revio-orange" /> Book Inspection
                    </Link>
                    <button onClick={() => { setServicesOpen(false); setConsultationOpen(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-revio-orange/10 hover:text-revio-orange font-medium transition-colors text-left">
                      <UserCheck className="w-4 h-4 text-revio-orange" /> Book Consultation
                    </button>
                    <Link href="/sell" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-revio-orange/10 hover:text-revio-orange font-medium transition-colors">
                      <DollarSign className="w-4 h-4 text-revio-orange" /> Sell Your Vehicle
                    </Link>
                    <Link href="/compare" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-revio-orange/10 hover:text-revio-orange font-medium transition-colors">
                      <GitCompare className="w-4 h-4 text-revio-orange" /> Compare Vehicles
                    </Link>
                    <Link href="/manufacturers" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-revio-orange/10 hover:text-revio-orange font-medium transition-colors">
                      <Car className="w-4 h-4 text-revio-orange" /> Manufacturer Intel
                    </Link>
                  </div>
                )}
              </div>
            </nav>

            {/* ── RIGHT ACTIONS ── */}
            <div className="hidden lg:flex items-center gap-2">
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold text-orange-400 bg-orange-500/10 border border-orange-500/25 hover:bg-orange-500/20 transition-all">
                      <LayoutDashboard className="w-4 h-4" /> Studio
                    </Link>
                  )}
                  <Link href="/account" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-400 hover:text-slate-200 border border-surface-border hover:border-surface-muted transition-all">
                    <User className="w-4 h-4" /> Account
                  </Link>
                </>
              ) : (
                <Link href="/login" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-slate-400 hover:text-slate-200 border border-surface-border hover:border-surface-muted transition-all">
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
              <button onClick={() => setConsultationOpen(true)}
                className="btn-revio px-4 py-2 rounded-xl text-sm font-bold text-white shadow-glow-orange flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Book Inspection
              </button>
            </div>

            {/* Mobile Toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="xl:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-surface-overlay">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── MOBILE DRAWER ── */}
        {mobileOpen && (
          <div className="xl:hidden bg-surface-card border-t border-surface-border px-4 py-4 space-y-1">
            <Link href="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">Home</Link>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${isActive(link.href) ? "text-revio-orange bg-revio-orange/10" : "text-slate-300 hover:bg-surface-overlay"}`}>
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-surface-border space-y-1">
              <Link href="/sell" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">Sell Your Vehicle</Link>
              <Link href="/inspection" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">Book Inspection</Link>
              <button onClick={() => { setMobileOpen(false); setConsultationOpen(true); }} className="block w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">Book Consultation</button>
              {user ? (
                <>
                  <Link href="/account" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">My Account</Link>
                  {isAdmin && <Link href="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-bold text-orange-400 bg-orange-500/10">Admin Studio</Link>}
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-overlay">Sign In</Link>
              )}
            </div>
          </div>
        )}
      </header>

      <ConsultationModal isOpen={consultationOpen} onClose={() => setConsultationOpen(false)} initialCategory="buying" />
    </>
  );
}
