import React from "react";
import Link from "next/link";
import { Car, ShieldCheck, Flame, MapPin, Phone, CheckCircle2 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-surface-card border-t border-surface-border text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-revio-gradient flex items-center justify-center text-white shadow-glow-orange">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-display font-bold text-white text-base">Revio Automotive</span>
                  <span className="text-slate-700 mx-0.5">|</span>
                  <span className="font-display font-bold text-ls-red text-base">L.S Performance</span>
                </div>
                <p className="text-[11px] text-slate-500">Your Trusted Vehicle Buying and Selling Partner</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Namibia's most trusted automotive ecosystem. Certified inspections, transparent Deal Scores, and L.S Performance expert intelligence — all in one platform.
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold pt-1">
              <span className="flex items-center gap-1 text-revio-orange">
                <CheckCircle2 className="w-3.5 h-3.5" /> Revio Certified
              </span>
              <span className="flex items-center gap-1 text-ls-red">
                <CheckCircle2 className="w-3.5 h-3.5" /> L.S Expert Rated
              </span>
            </div>
          </div>

          {/* Revio Services */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-revio-orange" /> Revio
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                ["/marketplace",     "Vehicle Marketplace"],
                ["/inspection",      "Book 150-Pt Inspection"],
                ["/services#sell",   "Sell Your Vehicle"],
                ["/finance",         "Finance Calculator"],
                ["/advice",          "Buying Advice"],
                ["/manufacturers",   "Manufacturer Intel"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* L.S Performance */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-ls-red" /> L.S Performance
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                ["/ls-performance",                 "Video Reviews Hub"],
                ["/ls-performance?tab=shorts",       "YouTube Shorts"],
                ["/compare",                         "Vehicle Comparison"],
                ["/ls-performance?category=4x4",     "4x4 & Off-Road"],
                ["/ls-performance?category=news",    "Automotive News"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500" /> Our Hubs
            </h4>
            <div className="space-y-4 text-xs">
              <div>
                <p className="font-semibold text-slate-300 mb-0.5">Windhoek HQ</p>
                <p>Independence Avenue, CBD</p>
                <p className="text-slate-600 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" /> +264 61 280 5500
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-300 mb-0.5">Swakopmund</p>
                <p>Sam Nujoma Avenue</p>
                <p className="text-slate-600 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" /> +264 64 402 1100
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© {new Date().getFullYear()} Revio Automotive | L.S Performance — Namibia. All Rights Reserved.</p>
          <div className="flex gap-5">
            {[
              ["/dashboard",  "Admin Portal"],
              ["/dashboard",  "Dealer Portal"],
              ["#",           "Privacy Policy"],
              ["#",           "Terms of Service"],
            ].map(([href, label]) => (
              <Link key={label} href={href} className="hover:text-slate-400 transition-colors">{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
