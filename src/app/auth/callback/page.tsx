"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

// This route handles Google OAuth callback
export default function AuthCallbackPage() {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const handleCallback = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                router.push("/dashboard");
            } else {
                router.push("/login");
            }
        };
        handleCallback();
    }, [router]);

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#020817" }}>
            <div className="text-center">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p style={{ color: "#94a3b8", fontSize: "14px" }}>Signing you in...</p>
            </div>
        </div>
    );
}
