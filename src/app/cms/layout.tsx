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
import GlobalToast from "@/components/common/GlobalToast";

const cmsNavItems = [
  { href: "/cms", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
  { href: "/cms/listings", label: "Vehicle Listings", icon: <Car className="w-4 h-4" /> },
  { href: "/cms/inspections", label: "150-Pt Inspections", icon: <ShieldCheck className="w-4 h-4" /> },
  { href: "/cms/sell-submissions", label: "Sell Requests", icon: <Send className="w-4 h-4" /> },
  { href: "/cms/leads", label: "Leads Inbox", icon: <Users className="w-4 h-4" /> },
  { href: "/cms/bookings", label: "Bookings", icon: <Calendar className="w-4 h-4" /> },
  { href: "/cms/reviews", label: "L.S Reviews", icon: <Flame className="w-4 h-4" /> },
  { href: "/cms/articles", label: "Advisory & Articles Hub", icon: <BookOpen className="w-4 h-4" /> },
  { href: "/cms/dealers", label: "Dealers", icon: <ShieldCheck className="w-4 h-4" /> },
  { href: "/cms/users", label: "Staff Users", icon: <Settings className="w-4 h-4" /> },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  owner: ["/cms", "/cms/listings", "/cms/inspections", "/cms/sell-submissions", "/cms/leads", "/cms/bookings", "/cms/reviews", "/cms/articles", "/cms/dealers", "/cms/users"],
  admin: ["/cms", "/cms/listings", "/cms/inspections", "/cms/sell-submissions", "/cms/leads", "/cms/bookings", "/cms/reviews", "/cms/articles", "/cms/dealers", "/cms/users"],
  editor: ["/cms", "/cms/reviews", "/cms/articles", "/cms/listings"],
  sales: ["/cms", "/cms/listings", "/cms/sell-submissions", "/cms/leads", "/cms/bookings", "/cms/dealers"],
  inspector: ["/cms", "/cms/inspections", "/cms/bookings", "/cms/listings"],
  staff: ["/cms", "/cms/listings", "/cms/inspections", "/cms/sell-submissions", "/cms/leads", "/cms/bookings", "/cms/reviews", "/cms/articles", "/cms/dealers", "/cms/users"],
};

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
        // BUG-003 fix: Removed the `revio_staff_demo` localStorage bypass.
        // Setting localStorage.revio_staff_demo = "true" no longer grants CMS access.
        // The only trusted auth sources are:
        // 1. A verified Supabase JWT (supabase.auth.getUser())
        // 2. The revio_staff_session cookie — set server-side via /api/auth/staff-login
        //    (The middleware validates this cookie too; it cannot be faked without the passcode)
        
        const { data: { user } } = await supabase.auth.getUser();

        // Check for passcode-issued session cookie (set server-side after passcode verification)
        const hasPasscodeCookie = typeof document !== "undefined" && document.cookie.includes("revio_staff_session=true");

        if (user) {
          // Retrieve display metadata from localStorage (read-only; doesn't gate access)
          const storedRole = typeof window !== "undefined" ? localStorage.getItem("revio_staff_role") || "staff" : "staff";
          const storedEmail = typeof window !== "undefined" ? localStorage.getItem("revio_staff_email") || "staff@revioautomotive.com" : "staff@revioautomotive.com";

          setUserEmail(user.email || storedEmail);
          setUserRole(storedRole);
          setLoading(false);

          // Update role from profile in background
          (async () => {
            try {
              const { data: profile } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .maybeSingle();
              if (profile?.role) {
                setUserRole(profile.role);
              }
            } catch {}
          })();
          return;
        }

        if (hasPasscodeCookie) {
          // Passcode session: show display name from localStorage (display only)
          const storedRole = typeof window !== "undefined" ? localStorage.getItem("revio_staff_role") || "staff" : "staff";
          const storedEmail = typeof window !== "undefined" ? localStorage.getItem("revio_staff_email") || "staff@revioautomotive.com" : "staff@revioautomotive.com";
          setUserEmail(storedEmail);
          setUserRole(storedRole);
          setLoading(false);
          return;
        }

        // Not authenticated — redirect to CMS login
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
      document.cookie = "revio_staff_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }
    try {
      await supabase.auth.signOut();
    } catch {}
    router.push("/cms/login");
  };

  return (
    <div className="min-h-screen bg-[#12161F] flex font-sans text-left text-zinc-100">
      <CommandPalette />
      <GlobalToast />

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-[#1E2530] border-r border-[#2D3748] z-40 flex flex-col transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Logo */}
        <div className="p-5 border-b border-[#2D3748] space-y-1.5">
          <div className="text-[10px] font-black text-revio-orange uppercase tracking-wider font-heading">
            Protected Staff Hub
          </div>
          <div className="text-xl font-black text-white font-heading tracking-wide flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              Revio <span className="text-zinc-500 font-light">|</span> <span className="text-ls-red">L.S</span> CMS
            </span>
          </div>
          <div className="text-xs text-zinc-400 truncate flex items-center justify-between pt-1">
            <span className="truncate max-w-[130px] font-medium">{userEmail}</span>
            <span className="px-2 py-0.5 rounded-full bg-revio-orange/20 border border-revio-orange/40 text-revio-orange text-[9px] font-black uppercase font-heading flex-shrink-0">
              {userRole}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1 font-heading uppercase text-xs font-black tracking-wider">
          {(() => {
            const allowed = ROLE_PERMISSIONS[userRole] || ROLE_PERMISSIONS["staff"];
            const items = cmsNavItems.filter((item) => allowed.includes(item.href));
            return items.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/cms" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? "bg-revio-orange/20 text-revio-orange border border-revio-orange/40 shadow-glow-orange font-black"
                      : "text-zinc-300 hover:text-white hover:bg-[#12161F]"
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto text-revio-orange" />}
                </Link>
              );
            });
          })()}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-[#2D3748] space-y-1 font-heading uppercase text-xs font-black tracking-wider">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-[#12161F] transition-all"
          >
            <Globe className="w-4 h-4 text-revio-orange" /> Public Website
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header Bar for Mobile Toggle & Search */}
        <header className="h-16 border-b border-[#2D3748] bg-[#1E2530]/90 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-[#12161F] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold">
            <span className="hidden sm:inline font-heading uppercase text-zinc-500">Portal Status:</span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black font-heading uppercase flex items-center gap-1 shadow-glow-orange">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live & Protected
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cms/listings"
              className="px-4 py-2 btn-revio text-white font-black text-xs uppercase font-heading tracking-wider rounded-xl shadow-ambient-glow transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Car className="w-3.5 h-3.5" /> Manage Vehicles
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 bg-[#12161F]">{children}</main>
      </div>
    </div>
  );
}
