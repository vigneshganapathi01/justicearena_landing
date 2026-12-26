import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './landing.css';

export const metadata: Metadata = {
  title: 'Justice Arena · Free Fire squad tournaments',
  description: 'See the live Free Fire tournaments, register your squad, and follow every match, result and standing.',
  icons: { icon: '/art/justice-arena-favicon.png', apple: '/art/justice-arena-touch.png' },
};
export const viewport: Viewport = { themeColor: '#090b10', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
