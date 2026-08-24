"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, ShieldCheck, Phone, ChevronDown, Menu, X, DollarSign, GitCompare, UserCheck, Sparkles, Flame
} from "lucide-react";
import ConsultationModal from "@/components/consultation/ConsultationModal";
import CurrencySelector from "@/components/common/CurrencySelector";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/sell", label: "Sell / Valuation" },
    { href: "/ls-performance", label: "L.S Reviews" },
    { href: "/compare", label: "Compare" },
    { href: "/inspection", label: "150-Pt Inspection" },
    { href: "/finance", label: "Finance Calculator" },
    { href: "/contact", label: "Contact Us" },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      {/* ── TOP ANNOUNCEMENT BAR ── */}
      <div className="bg-gradient-to-r from-revio-orange via-orange-600 to-amber-600 text-white text-[11px] py-2 px-4 shadow-sm font-heading tracking-wider uppercase font-bold">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-200" />
            <span>Revio Automotive CC × L.S Performance — Namibia&apos;s 150-Point Certified Auto Hub</span>
          </div>
          <div className="flex items-center gap-5 ml-auto text-xs font-sans normal-case">
            <a href="tel:+264816843094" className="flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity font-tabular font-bold">
              <Phone className="w-3.5 h-3.5" /> +264 81 684 3094
            </a>
            <a href="mailto:revioautomotivecc@gmail.com" className="hidden md:flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity font-bold">
              revioautomotivecc@gmail.com
            </a>
            <button
              onClick={() => setConsultationOpen(true)}
              className="hidden sm:flex items-center gap-1 font-heading font-black uppercase text-[11px] text-white hover:underline bg-white/20 px-3 py-0.5 rounded-full cursor-pointer"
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
          <div className="flex items-center justify-between h-18">
            {/* ── BRAND LOGO ── */}
            <Link href="/" className="flex items-center gap-3.5 group flex-shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-revio-orange to-amber-500 flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform border border-white/20">
                <Car className="w-5 h-5" />
              </div>
              <div className="flex flex-col leading-tight text-left">
                <div className="flex items-center gap-1.5 font-heading">
                  <span className="font-black text-white text-2xl tracking-wide uppercase">Revio</span>
                  <span className="text-zinc-600 font-light">|</span>
                  <span className="font-black text-ls-red text-2xl tracking-wide uppercase flex items-center gap-1">
                    L.S <Flame className="w-4 h-4 text-ls-red" />
                  </span>
                </div>
                <span className="text-[9px] font-black text-revio-orange tracking-widest uppercase font-heading">
                  Namibia Premier Auto Platform
                </span>
              </div>
            </Link>

            {/* ── DESKTOP NAVIGATION ── */}
            <nav className="hidden xl:flex items-center gap-1 font-heading uppercase text-xs font-black tracking-wider">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl transition-all relative nav-link-draw ${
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
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-[#1E2530] transition-all cursor-pointer"
                >
                  Services <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-1 w-64 bg-[#1A202C] border border-[#2D3748] rounded-2xl shadow-2xl p-2 z-50 text-left">
                    <Link
                      href="/marketplace"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <Car className="w-4 h-4 text-revio-orange" /> Vehicle Marketplace
                    </Link>
                    <Link
                      href="/inspection"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-revio-orange" /> 150-Point Inspection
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
                    <Link
                      href="/sell"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <DollarSign className="w-4 h-4 text-revio-orange" /> Sell / Value Your Vehicle
                    </Link>
                    <Link
                      href="/compare"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <GitCompare className="w-4 h-4 text-revio-orange" /> Compare Live Inventory
                    </Link>
                    <Link
                      href="/manufacturers"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors"
                    >
                      <Car className="w-4 h-4 text-revio-orange" /> Manufacturer Intelligence
                    </Link>
                  </div>
                )}
              </div>
            </nav>

            {/* ── RIGHT ACTIONS ── */}
            <div className="hidden lg:flex items-center gap-3">
              <CurrencySelector />
              <Link
                href="/sell"
                className="px-4 py-2.5 rounded-xl text-xs font-black uppercase font-heading tracking-wider text-revio-orange bg-revio-orange/10 border border-revio-orange/30 hover:bg-revio-orange/20 transition-all"
              >
                Sell Car (2 Min)
              </Link>
              <button
                onClick={() => setConsultationOpen(true)}
                className="px-5 py-2.5 rounded-xl text-xs font-black uppercase font-heading tracking-wider text-white btn-revio shadow-ambient-glow transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Book Consultation
              </button>
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1E2530] cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* ── MOBILE DRAWER ── */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#1A202C] border-t border-[#2D3748] px-4 py-5 space-y-2 text-left font-heading uppercase">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-3 rounded-xl text-xs font-black tracking-wider transition-colors ${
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
                href="/sell"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-3 rounded-xl text-xs font-black uppercase tracking-wider text-revio-orange bg-revio-orange/10 border border-revio-orange/30"
              >
                Sell Your Car (Instant Offer)
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setConsultationOpen(true);
                }}
                className="block w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider text-white btn-revio text-center cursor-pointer shadow-ambient-glow"
              >
                Book Inspection / Consultation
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
