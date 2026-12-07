import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Lora } from 'next/font/google';
import { SWRegister } from '@/components/sw-register';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const serif = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Marginalia — a collaborative notebook for engineers who think in text',
  description:
    'Rich-text blocks, slash commands, real-time collaboration, offline-first. Built with Next.js 15, Tiptap, Yjs CRDT.',
  openGraph: {
    title: 'Marginalia',
    description: 'A collaborative notebook for engineers who think in text.',
    type: 'website',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0b0a10',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} ${serif.variable} dark`}>
      <body className="bg-bg text-zinc-200 antialiased font-sans">
        <SWRegister />
        {children}
      </body>
    </html>
  );
}
