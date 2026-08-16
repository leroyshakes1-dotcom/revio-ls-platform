import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Revio Automotive | Windhoek, Namibia',
  description: 'Get in touch with Revio Automotive in Windhoek, Namibia for sales, support, and inquiries.',
  openGraph: {
    title: 'Contact Revio Automotive | Windhoek, Namibia',
    description: 'Get in touch with Revio Automotive in Windhoek, Namibia for sales, support, and inquiries.',
    type: 'website',
  }
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
