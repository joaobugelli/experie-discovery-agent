import type { Metadata, Viewport } from 'next';
import { Urbanist } from 'next/font/google';
import './globals.css';

const urbanist = Urbanist({
  subsets: ['latin'],
  variable: '--font-urbanist',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Experiê — Descubra São Paulo',
  description: 'Mapeando a vida gastronômica e cultural de São Paulo através de conversas reais.',
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`dark bg-black ${urbanist.variable}`}>
      <body className="min-h-dvh bg-black text-zinc-100 flex flex-col antialiased selection:bg-indigo-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
