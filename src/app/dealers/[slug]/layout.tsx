import { Metadata } from "next";
import { getDealerBySlug } from "@/lib/data";

interface Props {
  children: React.ReactNode;
  params: { slug: string };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const d = await getDealerBySlug(params.slug);
  const dealerName = d?.company_name || "Verified Dealership";
  const city = d?.city || "Namibia";
  return {
    title: `${dealerName} — Verified Dealer Storefront | Revio Namibia`,
    description: `Browse certified pre-owned vehicles, contact details, and location of ${dealerName} in ${city}, Namibia. All vehicles are Revio-certified.`,
  };
}

export default function DealerLayout({ children }: Props) {
  return <>{children}</>;
}
