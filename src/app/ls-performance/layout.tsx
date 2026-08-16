import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'L.S Performance Reviews | Namibia\'s Premier Auto Reviews',
  description: 'Namibia\'s premier automotive telemetry and independent buying verdicts from L.S Performance.',
  openGraph: {
    title: 'L.S Performance Reviews | Namibia\'s Premier Auto Reviews',
    description: 'Namibia\'s premier automotive telemetry and independent buying verdicts from L.S Performance.',
    type: 'website',
  }
};

export default function LSPerformanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
