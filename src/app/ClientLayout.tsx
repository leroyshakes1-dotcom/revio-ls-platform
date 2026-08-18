"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CurrencyProvider } from "@/lib/currencyContext";
import GlobalToast from "@/components/common/GlobalToast";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const isAuthPage = pathname === "/login" || pathname === "/signup";
    const isCmsOrAdmin = pathname.startsWith('/cms') || pathname.startsWith('/admin');
    const hideNavFooter = isAuthPage || isCmsOrAdmin;

    return (
        <CurrencyProvider>
            <GlobalToast />
            {!hideNavFooter && <Navbar />}
            <main className="flex-1">{children}</main>
            {!hideNavFooter && <Footer />}
        </CurrencyProvider>
    );
}
