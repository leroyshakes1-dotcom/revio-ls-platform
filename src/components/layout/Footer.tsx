import React from "react";
import Link from "next/link";
import { Car, ShieldCheck, Flame, MapPin, Phone, CheckCircle2, Award } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0D1B1E] border-t border-[#2D3748] text-zinc-400 text-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 text-left">

          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-revio-orange to-amber-500 flex items-center justify-center text-white shadow-glow-orange border border-white/20">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-heading">
                  <span className="font-black text-white text-lg tracking-wide uppercase">Revio Automotive</span>
                  <span className="text-zinc-600 font-light">|</span>
                  <span className="font-black text-ls-red text-lg tracking-wide uppercase flex items-center gap-1">
                    L.S Performance <Flame className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 font-sans">Your Trusted Vehicle Buying and Selling Partner in Namibia</p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Namibia&apos;s premier certified automotive ecosystem. 150-point diagnostic inspections, algorithmic Deal Scores, and independent road reviews published by chief editor <strong className="text-zinc-200">Patrick Ileka</strong>.
            </p>
            <div className="flex items-center gap-4 text-xs font-heading font-black uppercase tracking-wider pt-1">
              <span className="flex items-center gap-1 text-revio-orange">
                <CheckCircle2 className="w-3.5 h-3.5" /> Revio Certified
              </span>
              <span className="flex items-center gap-1 text-ls-red">
                <Flame className="w-3.5 h-3.5 fill-current" /> L.S Road Tested
              </span>
            </div>
          </div>

          {/* Revio Ecosystem */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-black text-xs uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-revio-orange" /> Revio Services
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                ["/marketplace",     "Vehicle Marketplace"],
                ["/inspection",      "Book 150-Pt Inspection"],
                ["/sell",            "Sell Your Vehicle"],
                ["/finance",         "Finance Calculator & PDF"],
                ["/advice",          "Namibia Buying Advice"],
                ["/manufacturers",   "Manufacturer Intel"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-revio-orange transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* L.S Performance Editorial */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-black text-xs uppercase tracking-widest flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-ls-red" /> L.S Performance
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                ["/ls-performance",                 "Video Reviews Hub"],
                ["/compare",                         "4-Way Vehicle Matrix"],
                ["/ls-performance?category=4x4",     "Desert & 4x4 Off-Road"],
                ["/ls-performance?category=news",    "Namibian Auto News"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-ls-red transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations & Official Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-heading font-black text-xs uppercase tracking-widest flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-revio-orange" /> Contact & HQ
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-bold text-white mb-0.5">Windhoek HQ — Namibia</p>
                <p className="text-zinc-300">Independence Avenue, CBD</p>
                <p className="text-white font-tabular font-bold flex items-center gap-1 mt-1">
                  <Phone className="w-3 h-3 text-revio-orange" /> +264 81 684 3094
                </p>
                <p className="text-zinc-300 text-[11px] mt-0.5">revioautomotivecc@gmail.com</p>
                <p className="text-zinc-400 text-[10px] mt-2 leading-tight">
                  <strong className="text-zinc-300">Hours:</strong> Mon–Thu 8am–5pm · Fri 8am–5pm<br />
                  <span className="text-orange-400 font-semibold">Closed Fri 5pm & Sat for Sabbath</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Legal Bottom */}
        <div className="mt-12 pt-6 border-t border-[#2D3748] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="space-y-1 text-left">
            <p className="text-[10px] text-zinc-500">
              Revio Automotive CC is an independent automotive facilitation platform in Namibia. Chief Editor & Publisher: Patrick Ileka.
            </p>
            <p>© {new Date().getFullYear()} Revio Automotive CC × L.S Performance — Namibia. All Rights Reserved.</p>
          </div>
          <div className="flex gap-5">
            {[
              ["/privacy",  "Privacy Policy"],
              ["/terms",    "Terms of Service"],
            ].map(([href, label]) => (
              <Link key={label} href={href} className="hover:text-zinc-300 transition-colors font-heading uppercase text-[11px]">{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
