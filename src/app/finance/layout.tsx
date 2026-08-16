import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vehicle Finance Calculator | Revio Automotive Namibia',
  description: 'Calculate vehicle finance, monthly installments, and apply for car loans in Namibia.',
  openGraph: {
    title: 'Vehicle Finance Calculator | Revio Automotive Namibia',
    description: 'Calculate vehicle finance, monthly installments, and apply for car loans in Namibia.',
    type: 'website',
  }
};

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
