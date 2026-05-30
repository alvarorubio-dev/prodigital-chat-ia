import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ProDigital.lat — Páginas Web para Contratistas en USA',
  description: 'Páginas web profesionales para roofers, plumbers y landscapers en USA. Lista en 72 horas por $399 USD. Dominio, hosting y WhatsApp incluidos.',
  openGraph: {
    title: 'ProDigital.lat — Páginas Web para Contratistas en USA',
    description: 'Páginas web profesionales para roofers, plumbers y landscapers en USA. Lista en 72 horas por $399 USD.',
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
