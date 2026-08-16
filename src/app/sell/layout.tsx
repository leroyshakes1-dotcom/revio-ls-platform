import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Your Vehicle | Revio Automotive Namibia',
  description: 'Sell your car fast in Namibia. Get a valuation and sell directly to Revio Automotive.',
  openGraph: {
    title: 'Sell Your Vehicle | Revio Automotive Namibia',
    description: 'Sell your car fast in Namibia. Get a valuation and sell directly to Revio Automotive.',
    type: 'website',
  }
};

export default function SellLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
