import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '150-Point Inspection | Revio Automotive Namibia',
  description: 'Discover Revio\'s rigorous 150-point inspection process ensuring quality certified pre-owned vehicles.',
  openGraph: {
    title: '150-Point Inspection | Revio Automotive Namibia',
    description: 'Discover Revio\'s rigorous 150-point inspection process ensuring quality certified pre-owned vehicles.',
    type: 'website',
  }
};

export default function InspectionLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
