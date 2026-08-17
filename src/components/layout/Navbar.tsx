"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, ShieldCheck, Phone, ChevronDown, Menu, X, DollarSign, GitCompare, UserCheck, Sparkles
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
      <div className="bg-gradient-to-r from-revio-orange via-orange-600 to-revio-amber text-white text-xs py-2 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Revio Certified Automotive Platform — Buy & Sell Vehicles with 150-Point Verification in Namibia</span>
          </div>
          <div className="flex items-center gap-5 ml-auto text-xs">
            <a href="tel:+264816843094" className="flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity font-mono font-bold">
              <Phone className="w-3.5 h-3.5" /> +264 81 684 3094
            </a>
            <a href="mailto:revioautomotivecc@gmail.com" className="hidden md:flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity font-bold">
              revioautomotivecc@gmail.com
            </a>
            <button
              onClick={() => setConsultationOpen(true)}
              className="hidden sm:flex items-center gap-1 font-bold text-white hover:underline bg-white/10 px-2.5 py-0.5 rounded-full"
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
            ? "bg-[#3B4252]/95 backdrop-blur-xl border-b border-[#4C566A] shadow-2xl"
            : "bg-[#2E3440] border-b border-[#4C566A]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* ── LOGO ── */}
            <Link href="/" className="flex items-center gap-3.5 group flex-shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform border border-white/20">
                <Car className="w-5 h-5" />
              </div>
              <div className="flex flex-col leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-black text-white text-xl tracking-tight">Revio</span>
                  <span className="text-zinc-600 font-light">|</span>
                  <span className="font-display font-black text-red-500 text-xl tracking-tight">L.S Performance</span>
                </div>
                <span className="text-[9px] font-extrabold text-orange-400 tracking-widest uppercase">
                  Namibia Premier Auto Platform
                </span>
              </div>
            </Link>

            {/* ── DESKTOP NAVIGATION ── */}
            <nav className="hidden xl:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive(link.href)
                      ? "text-revio-orange bg-revio-orange/15 border border-revio-orange/30 shadow-glow-orange"
                      : "text-zinc-300 hover:text-white hover:bg-[#242C3D]"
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
                <button onClick={() => setServicesOpen(!servicesOpen)} className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-[#242C3D] transition-all">
                  More Services <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-1 w-64 bg-[#1e293b] border border-[#334155] rounded-2xl shadow-2xl p-2 z-50">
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
                      <ShieldCheck className="w-4 h-4 text-revio-orange" /> Book 150-Point Inspection
                    </Link>
                    <button
                      onClick={() => {
                        setServicesOpen(false);
                        setConsultationOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-white hover:bg-revio-orange/20 hover:text-revio-orange font-bold transition-colors text-left"
                    >
                      <UserCheck className="w-4 h-4 text-revio-orange" /> Book Free Advisory Call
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
                      <GitCompare className="w-4 h-4 text-revio-orange" /> Compare Vehicles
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

            {/* ── RIGHT ACTION BUTTONS ── */}
            <div className="hidden lg:flex items-center gap-3">
              <CurrencySelector />
              <Link
                href="/cms"
                className="px-3.5 py-2 rounded-xl text-xs font-black text-amber-300 bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 hover:border-amber-400 transition-all flex items-center gap-1.5 shadow-md group"
                title="Staff Control Hub (CMS)"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                <span>Staff CMS</span>
              </Link>
              <Link
                href="/sell"
                className="px-4 py-2 rounded-xl text-xs font-extrabold text-revio-orange bg-revio-orange/10 border border-revio-orange/30 hover:bg-revio-orange/20 transition-all"
              >
                Sell Car (2 Min)
              </Link>
              <button
                onClick={() => setConsultationOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-revio-orange hover:bg-orange-500 shadow-glow-orange transition-all flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Book Consultation
              </button>
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#242C3D]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── MOBILE DRAWER ── */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#1A202C] border-t border-[#2D3748] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  isActive(link.href)
                    ? "text-revio-orange bg-revio-orange/15 border border-revio-orange/30"
                    : "text-zinc-300 hover:bg-[#242C3D]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-[#2D3748] space-y-2">
              <Link
                href="/cms"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl text-xs font-black text-amber-300 bg-amber-500/15 border border-amber-500/30 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" /> Staff CMS Control Portal
              </Link>
              <Link
                href="/sell"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 rounded-xl text-xs font-extrabold text-revio-orange bg-revio-orange/10 border border-revio-orange/30"
              >
                Sell Your Car (Instant Offer)
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setConsultationOpen(true);
                }}
                className="block w-full py-2.5 rounded-xl text-xs font-extrabold text-white bg-revio-orange text-center"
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
