import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Revio Automotive | Namibia\'s Premier Automotive Ecosystem',
  description: 'Learn about Revio Automotive, our mission, and how we are transforming the Namibian car market.',
  openGraph: {
    title: 'About Revio Automotive | Namibia\'s Premier Automotive Ecosystem',
    description: 'Learn about Revio Automotive, our mission, and how we are transforming the Namibian car market.',
    type: 'website',
  }
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
