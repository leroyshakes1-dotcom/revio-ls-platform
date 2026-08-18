"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Car, Calendar, Users, Settings, LogOut, Flame, Menu,
  ChevronRight, ShieldCheck, Globe, BarChart3, BookOpen, Send
} from "lucide-react";
import CommandPalette from "@/components/common/CommandPalette";

const cmsNavItems = [
  { href: "/cms", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
  { href: "/cms/listings", label: "Vehicle Listings", icon: <Car className="w-4 h-4" /> },
  { href: "/cms/inspections", label: "150-Pt Inspections", icon: <ShieldCheck className="w-4 h-4" /> },
  { href: "/cms/sell-submissions", label: "Sell Requests", icon: <Send className="w-4 h-4" /> },
  { href: "/cms/leads", label: "Leads Inbox", icon: <Users className="w-4 h-4" /> },
  { href: "/cms/bookings", label: "Bookings", icon: <Calendar className="w-4 h-4" /> },
  { href: "/cms/reviews", label: "L.S Reviews", icon: <Flame className="w-4 h-4" /> },
  { href: "/cms/articles", label: "Articles & Advice", icon: <BookOpen className="w-4 h-4" /> },
  { href: "/cms/dealers", label: "Dealers", icon: <ShieldCheck className="w-4 h-4" /> },
  { href: "/cms/users", label: "Staff Users", icon: <Settings className="w-4 h-4" /> },
];

export default function CMSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("staff");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkStaffAuth() {
      if (pathname === "/cms/login") {
        setLoading(false);
        return;
      }

      try {
        const isDemoStaff = typeof window !== "undefined" && localStorage.getItem("revio_staff_demo") === "true";
        const storedRole = typeof window !== "undefined" ? localStorage.getItem("revio_staff_role") || "owner" : "owner";
        const storedEmail = typeof window !== "undefined" ? localStorage.getItem("revio_staff_email") || "staff@revioautomotive.com" : "staff@revioautomotive.com";
        const { data: { user } } = await supabase.auth.getUser();

        if (isDemoStaff) {
          setUserEmail(storedEmail);
          setUserRole(storedRole);
          setLoading(false);
          return;
        }

        if (user) {
          const defaultRole = user.email === "staff@revioautomotive.com" ? "owner" : storedRole;
          setUserEmail(user.email || storedEmail);
          setUserRole(defaultRole);
          setLoading(false);

          // Update profile role in background without blocking page render
          (async () => {
            try {
              const { data: profile } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .maybeSingle();
              if (profile?.role) setUserRole(profile.role);
            } catch {}
          })();
          return;
        }

        // If not logged in, redirect to /cms/login
        router.push(`/cms/login?redirect=${encodeURIComponent(pathname)}`);
      } catch (err) {
        console.error("Staff auth check error:", err);
        router.push(`/cms/login?redirect=${encodeURIComponent(pathname)}`);
      }
    }
    checkStaffAuth();
  }, [pathname, router]);

  if (pathname === "/cms/login") {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2E3440] flex flex-col items-center justify-center font-sans space-y-3">
        <div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400 font-bold">Verifying Staff Authentication...</p>
      </div>
    );
  }

  const handleSignOut = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("revio_staff_demo");
      localStorage.removeItem("revio_staff_role");
      localStorage.removeItem("revio_staff_email");
    }
    await supabase.auth.signOut();
    router.push("/cms/login");
  };

  return (
    <div className="min-h-screen bg-[#2E3440] flex font-sans text-left">
      <CommandPalette />

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-[#3B4252] border-r border-[#4C566A] z-40 flex flex-col transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Logo */}
        <div className="p-5 border-b border-[#4C566A] space-y-1">
          <div className="text-[10px] font-extrabold text-revio-orange uppercase tracking-wider">
            Protected Staff Hub
          </div>
          <div className="text-lg font-black text-white flex items-center justify-between">
            <span>Revio Control Hub</span>
          </div>
          <div className="text-xs text-zinc-400 truncate flex items-center justify-between pt-1">
            <span className="truncate max-w-[140px]">{userEmail}</span>
            <span className="px-2 py-0.5 rounded bg-revio-orange/20 text-revio-orange text-[9px] font-black uppercase flex-shrink-0">
              {userRole}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {cmsNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/cms" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-revio-orange/15 text-revio-orange border border-revio-orange/30 shadow-glow-orange"
                    : "text-zinc-300 hover:text-white hover:bg-[#434C5E]"
                }`}
              >
                {item.icon}
                {item.label}
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-[#4C566A] space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-[#434C5E] transition-all"
          >
            <Globe className="w-4 h-4 text-revio-orange" /> Public Website
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-left"
          >
            <LogOut className="w-4 h-4 text-red-400" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header Bar for Mobile Toggle & Search */}
        <header className="h-16 border-b border-[#4C566A] bg-[#3B4252]/80 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-[#434C5E]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold">
            <span className="hidden sm:inline">Portal Status:</span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live & Protected
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cms/listings"
              className="px-3.5 py-1.5 bg-revio-orange/20 text-revio-orange hover:bg-revio-orange hover:text-white font-extrabold text-xs rounded-xl border border-revio-orange/30 transition-all flex items-center gap-1.5"
            >
              <Car className="w-3.5 h-3.5" /> Manage Vehicles
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
