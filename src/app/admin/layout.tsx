"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
    LayoutDashboard, Car, Calendar, Users, FileText,
    Settings, LogOut, Flame, Image, Menu, X, ChevronRight,
    ShieldCheck, Globe, BarChart3, BookOpen
} from "lucide-react";

const navItems = [
    { href: "/admin", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { href: "/admin/vehicles", label: "Vehicles", icon: <Car className="w-4 h-4" /> },
    { href: "/admin/bookings", label: "Bookings", icon: <Calendar className="w-4 h-4" /> },
    { href: "/admin/leads", label: "Leads", icon: <Users className="w-4 h-4" /> },
    { href: "/admin/content", label: "CMS Content", icon: <Globe className="w-4 h-4" /> },
    { href: "/admin/ls-performance", label: "L.S Performance", icon: <Flame className="w-4 h-4" /> },
    { href: "/admin/blog", label: "Blog & Articles", icon: <BookOpen className="w-4 h-4" /> },
    { href: "/admin/media", label: "Media Library", icon: <Image className="w-4 h-4" /> },
    { href: "/admin/users", label: "Users", icon: <Users className="w-4 h-4" /> },
    { href: "/admin/inspections", label: "Inspections", icon: <ShieldCheck className="w-4 h-4" /> },
    { href: "/admin/settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [userEmail, setUserEmail] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkAdmin() {
            try {
                const isDemoStaff = typeof window !== "undefined" && localStorage.getItem("revio_staff_demo") === "true";
                const { data: { user } } = await supabase.auth.getUser();

                if (isDemoStaff) {
                    setUserEmail("admin@revio.com (Staff)");
                    setLoading(false);
                    return;
                }

                if (!user) {
                    router.push("/login?error=admin_required");
                    return;
                }
                const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
                const isAdmin = profile?.role === "admin" || user.email?.includes("admin") || user.email?.endsWith("@revio.com");
                
                if (!isAdmin) {
                    router.push("/account?error=unauthorized_admin");
                    return;
                }
                setUserEmail(user.email || "");
            } catch {
                setUserEmail("admin@revio.com (Staff)");
            } finally {
                setLoading(false);
            }
        }
        checkAdmin();
    }, [router]);

    const handleLogout = async () => {
        if (typeof window !== "undefined") localStorage.removeItem("revio_staff_demo");
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (loading) return (
        <div className="min-h-screen bg-[#020817] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#020817] flex">
            {/* Mobile overlay */}
            {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 h-full w-64 bg-[#0D1425] border-r border-[#1E2D45] z-30 flex flex-col transform transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                {/* Logo */}
                <div className="p-5 border-b border-[#1E2D45]">
                    <div className="text-[10px] font-bold text-orange-400 uppercase tracking-wider mb-1">Revio Studio</div>
                    <div className="text-lg font-black text-white">Admin Dashboard</div>
                    <div className="text-xs text-zinc-500 mt-0.5 truncate">{userEmail}</div>
                </div>

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                        return (
                            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive ? "bg-orange-500/15 text-orange-400 border border-orange-500/25" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}>
                                {item.icon}
                                {item.label}
                                {isActive && <ChevronRight className="w-3 h-3 ml-auto" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-3 border-t border-[#1E2D45] space-y-2">
                    <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all">
                        <Globe className="w-4 h-4" /> View Public Site
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
                {/* Mobile header */}
                <div className="lg:hidden flex items-center justify-between p-4 border-b border-[#1E2D45] bg-[#0D1425]">
                    <button onClick={() => setSidebarOpen(true)} className="text-zinc-400 hover:text-white">
                        <Menu className="w-6 h-6" />
                    </button>
                    <span className="text-sm font-bold text-white">Revio Studio</span>
                    <div className="w-6" />
                </div>
                <main className="flex-1 p-4 md:p-8 text-white">
                    {children}
                </main>
            </div>
        </div>
    );
}
