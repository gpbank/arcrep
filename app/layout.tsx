import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ArcRep — Agent Reputation Explorer',
  description: 'ERC-8004 agent reputation dashboard — trust scores, transaction history, on-chain analytics for Arc Network',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-arc-bg text-gray-100 min-h-screen">{children}</body>
    </html>
  );
}
