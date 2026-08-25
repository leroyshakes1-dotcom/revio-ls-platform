"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Car, Calendar, Users, Globe, Flame, ShieldCheck, Settings, X, ArrowRight } from "lucide-react";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const commands = [
    { title: "Manage Vehicle Inventory", category: "Inventory", href: "/cms/listings", icon: <Car className="w-4 h-4 text-orange-400" /> },
    { title: "Add New Listing", category: "Inventory", href: "/cms/listings", icon: <Car className="w-4 h-4 text-emerald-400" /> },
    { title: "View Test Drive Bookings", category: "Leads", href: "/cms/bookings", icon: <Calendar className="w-4 h-4 text-cyan-400" /> },
    { title: "View Customer Leads", category: "Leads", href: "/cms/leads", icon: <Users className="w-4 h-4 text-purple-400" /> },
    { title: "Customer Sell & Valuation Requests", category: "Leads", href: "/cms/sell-submissions", icon: <Globe className="w-4 h-4 text-emerald-400" /> },
    { title: "Staff CMS Control Hub", category: "Content", href: "/cms", icon: <Globe className="w-4 h-4 text-blue-400" /> },
    { title: "L.S Performance Reviews", category: "Content", href: "/cms/reviews", icon: <Flame className="w-4 h-4 text-rose-400" /> },
    { title: "150-Point Inspection Reports", category: "Quality", href: "/cms/inspections", icon: <ShieldCheck className="w-4 h-4 text-amber-400" /> },
    { title: "Staff & User Access Management", category: "Admin", href: "/cms/users", icon: <Settings className="w-4 h-4 text-zinc-400" /> },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  const navigate = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4 font-sans animate-fade-in">
      <div className="w-full max-w-xl bg-[#0D1425] border border-[#1E2D45] rounded-3xl shadow-2xl overflow-hidden space-y-0">
        
        {/* Search input bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#1E2D45] gap-3">
          <Search className="w-5 h-5 text-revio-orange" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search section (e.g. 'vehicles', 'leads')..."
            className="w-full bg-transparent text-white text-sm focus:outline-none placeholder-zinc-500"
          />
          <button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[#1E2D45]/40">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">No matching command found</div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.title}
                onClick={() => navigate(cmd.href)}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-[#111827] text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#111827] border border-[#1E2D45] group-hover:border-zinc-600">
                    {cmd.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white group-hover:text-revio-orange transition-colors">{cmd.title}</p>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">{cmd.category}</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </button>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 bg-[#070C18] border-t border-[#1E2D45] flex items-center justify-between text-[11px] text-zinc-500">
          <span>Navigate with <strong>Cmd + K</strong></span>
          <span>Press <strong>ESC</strong> to close</span>
        </div>
      </div>
    </div>
  );
}
