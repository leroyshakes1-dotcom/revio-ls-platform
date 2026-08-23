import type { Metadata } from "next";
import "./globals.css";
import { AmbientProvider } from "@/lib/ambientContext";
import ClientLayout from "./ClientLayout";

import CookieBanner from "@/components/legal/CookieBanner";

export const metadata: Metadata = {
  title: "Revio Automotive × L.S Performance | Namibia's Premier Automotive Ecosystem",
  description:
    "Namibia's ultimate automotive platform combining Revio Automotive certified marketplace, 150-point inspections, Deal Score intelligence, and L.S Performance luxury reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface-base text-zinc-100 min-h-screen flex flex-col justify-between">
        <AmbientProvider>
          <ClientLayout>{children}</ClientLayout>
        </AmbientProvider>
        <CookieBanner />
      </body>
    </html>
  );
}
