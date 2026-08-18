import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account | Revio × L.S Performance",
  description: "Manage your profile, view saved vehicles, verify bookings, and view customized recommendations.",
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
