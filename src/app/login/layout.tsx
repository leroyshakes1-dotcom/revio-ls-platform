import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In / Register | Revio × L.S Performance Namibia",
  description: "Access your customer dashboard, view saved listings, track bookings, or manage your staff CMS console.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
