import { Metadata } from "next";
import { MOCK_MANUFACTURERS } from "@/data/manufacturers";

interface Props {
  children: React.ReactNode;
  params: { slug: string };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const slug = params?.slug || "toyota";
  const brand =
    MOCK_MANUFACTURERS.find((m) => m.slug === slug || m.name.toLowerCase() === slug.toLowerCase()) ||
    MOCK_MANUFACTURERS[0];
  return {
    title: `${brand.name} Reliability & Failure Points | Revio Namibia`,
    description: `Inspect ${brand.name} reliability dossier, country of origin, common failure points in Namibia, and active marketplace inventory listings.`,
  };
}

export default function ManufacturerLayout({ children }: Props) {
  return <>{children}</>;
}
