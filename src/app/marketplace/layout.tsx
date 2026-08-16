import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vehicle Marketplace | Revio Automotive Namibia',
  description: 'Browse certified pre-owned vehicles in Namibia with Deal Score intelligence, 150-point inspections, and transparent pricing in NAD.',
  openGraph: {
    title: 'Revio Automotive Marketplace — Namibia',
    description: 'Find your perfect vehicle. Certified pre-owned cars with full inspection reports.',
    type: 'website',
  }
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
