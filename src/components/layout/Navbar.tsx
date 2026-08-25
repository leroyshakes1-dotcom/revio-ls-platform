"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, ShieldCheck, Phone, ChevronDown, Menu, X, DollarSign, GitCompare, UserCheck, Sparkles, Flame, Calculator, BookOpen, Mail, User
} from "lucide-react";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import CurrencySelector from "@/components/common/CurrencySelector";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const primaryLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/sell", label: "Sell Car" },
    { href: "/ls-performance", label: "L.S Reviews" },
    { href: "/compare", label: "Compare" },
    { href: "/advice", label: "Advice Hub" },
  ];

  const allLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/sell", label: "Sell / Valuation" },
    { href: "/ls-performance", label: "L.S Reviews" },
    { href: "/compare", label: "Compare Matrix" },
    { href: "/advice", label: "Buying Advice" },
    { href: "/inspection", label: "150-Pt Inspection" },
    { href: "/finance", label: "Finance Calculator" },
    { href: "/manufacturers", label: "Manufacturer Intel" },
    { href: "/contact", label: "Contact Us" },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      {/* ── TOP ANNOUNCEMENT BAR ── */}
      <div className="bg-gradient-to-r from-revio-orange via-orange-600 to-amber-600 text-white text-[11px] py-1.5 px-4 shadow-sm font-heading tracking-wider uppercase font-bold">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-200" />
            <span className="hidden sm:inline">Revio Automotive CC × L.S Performance — Namibia&apos;s 150-Point Certified Auto Hub</span>
            <span className="sm:hidden">Revio × L.S Performance — Namibia</span>
          </div>
          <div className="flex items-center gap-4 ml-auto text-xs font-sans normal-case">
            <a href="tel:+264816843094" className="flex items-center gap-1.5 opacity-95 hover:opacity-100 font-tabular font-bold">
              <Phone className="w-3.5 h-3.5" /> +264 81 684 3094
            </a>
            <button
              onClick={() => setConsultationOpen(true)}
              className="hidden md:flex items-center gap-1 font-heading font-black uppercase text-[11px] text-white hover:underline bg-white/20 px-2.5 py-0.5 rounded-full cursor-pointer"
            >
              Request Call-Back
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN HEADER ── */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "bg-[#161B24]/95 backdrop-blur-xl border-b border-[#2D3748] shadow-2xl"
            : "bg-[#12161F] border-b border-[#2D3748]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* ── BRAND LOGO ── */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-revio-orange to-amber-500 flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform border border-white/20">
                <Car className="w-5 h-5" />
              </div>
              <div className="flex flex-col leading-tight text-left">
                <div className="flex items-center gap-1.5 font-heading">
                  <span className="font-black text-white text-xl sm:text-2xl tracking-wide uppercase">Revio</span>
                  <span className="text-zinc-600 font-light">|</span>
                  <span className="font-black text-ls-red text-xl sm:text-2xl tracking-wide uppercase flex items-center gap-1">
                    L.S <Flame className="w-4 h-4 text-ls-red" />
                  </span>
                </div>
                <span className="text-[8px] sm:text-[9px] font-black text-revio-orange tracking-widest uppercase font-heading">
                  Namibia Auto Platform
                </span>
              </div>
            </Link>

            {/* ── DESKTOP NAVIGATION ── */}
            <nav className="hidden lg:flex items-center gap-1 font-heading uppercase text-xs font-black tracking-wider">
              {primaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-xl transition-all relative nav-link-draw ${
                    isActive(link.href)
                      ? "text-revio-orange bg-revio-orange/15 border border-revio-orange/30 shadow-glow-orange"
                      : "text-zinc-300 hover:text-white hover:bg-[#1E2530]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Services Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
              >
                <button
                  onClick={() => setServicesOpen(!servicesOpen)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                    ["/inspection", "/finance", "/manufacturers", "/contact"].some(p => pathname.startsWith(p))
                      ? "text-revio-orange bg-revio-orange/15 border border-revio-orange/30"
                      : "text-zinc-300 hover:text-white hover:bg-[#1E2530]"
                  }`}
                >
                  More <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-1 w-64 bg-[#1A202C] border border-[#2D3748] rounded-2xl shadow-2xl p-2 z-50 text-left">
                    <Link
                      href="/inspection"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-revio-orange" /> 150-Point Inspection
                    </Link>
                    <Link
                      href="/finance"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <Calculator className="w-4 h-4 text-revio-orange" /> Finance Calculator & PDF
                    </Link>
                    <Link
                      href="/manufacturers"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-revio-orange" /> Manufacturer Intelligence
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <Mail className="w-4 h-4 text-revio-orange" /> Contact & HQ
                    </Link>
                    <button
                      onClick={() => {
                        setServicesOpen(false);
                        setConsultationOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors text-left cursor-pointer font-heading uppercase"
                    >
                      <UserCheck className="w-4 h-4 text-revio-orange" /> Free Advisory Consultation
                    </button>
                  </div>
                )}
              </div>
            </nav>

            {/* ── RIGHT ACTIONS ── */}
            <div className="hidden sm:flex items-center gap-2.5">
              <CurrencySelector />
              <Link
                href={user ? "/account" : "/login"}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  user
                    ? "bg-[#1E2530] border-[#2D3748] text-white hover:border-revio-orange/60"
                    : "bg-[#1E2530] border-[#2D3748] text-zinc-300 hover:text-white hover:border-zinc-500"
                }`}
              >
                <User className="w-3.5 h-3.5 text-revio-orange" />
                <span className="font-heading uppercase tracking-wider">{user ? "Account" : "Sign In"}</span>
              </Link>
              <button
                onClick={() => setConsultationOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-black uppercase font-heading tracking-wider text-white btn-revio shadow-ambient-glow transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" /> Book Consultation
              </button>
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1E2530] cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* ── MOBILE DRAWER ── */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#1A202C] border-t border-[#2D3748] px-4 py-5 space-y-2 text-left font-heading uppercase max-h-[80vh] overflow-y-auto">
            {allLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-xs font-black tracking-wider transition-colors ${
                  isActive(link.href)
                    ? "text-revio-orange bg-revio-orange/15 border border-revio-orange/30"
                    : "text-zinc-300 hover:bg-[#1E2530]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[#2D3748] space-y-2">
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white bg-[#12161F] border border-[#2D3748]"
              >
                <User className="w-4 h-4 text-revio-orange" />
                {user ? "My Customer Account" : "Sign In / Register"}
              </Link>
              <div className="py-1">
                <CurrencySelector />
              </div>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setConsultationOpen(true);
                }}
                className="block w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider text-white btn-revio text-center cursor-pointer shadow-ambient-glow"
              >
                Book Inspection / Advisory
              </button>
            </div>
          </div>
        )}
      </header>

      <ConsultationModal
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
        initialCategory="buying"
      />
    </>
  );
}
