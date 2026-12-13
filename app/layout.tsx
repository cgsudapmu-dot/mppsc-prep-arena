import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, Noto_Sans_Devanagari, JetBrains_Mono, Cormorant_Garamond } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-luxury',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://mppsc-prep-arena.vercel.app'),
  title: 'MPPSC Prep Arena',
  description: 'Gamified AI Study Companion for MPPSC State Service Prelims 2027',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'MPPSC Prep Arena',
    description: 'Gamified AI Study Companion for MPPSC State Service Prelims 2027',
    type: 'website',
    siteName: 'MPPSC Prep Arena',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MPPSC Prep Arena',
    description: 'Gamified AI Study Companion for MPPSC State Service Prelims 2027',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PrepArena',
  },
};

export const viewport: Viewport = {
  themeColor: '#6D28D9',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-palette="violet"
      className={`${inter.variable} ${spaceGrotesk.variable} ${devanagari.variable} ${jetbrainsMono.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text-primary)] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
