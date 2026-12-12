import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Casing from '@/components/Casing';
import { site } from '@/lib/site';
import './globals.css';

// Fonts are self-hosted from npm (@fontsource/*) so builds work offline and in Docker.
const pixel = localFont({
  src: '../../node_modules/@fontsource/departure-mono/files/departure-mono-latin-400-normal.woff2',
  variable: '--font-pixel',
  weight: '400',
  display: 'swap',
});

const plex = localFont({
  src: [
    { path: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} | University of Canberra`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${pixel.variable} ${plex.variable} h-full`}>
      <body className="flex min-h-full flex-col font-mono">
        <a
          href="#main"
          className="inverse sr-only z-70 focus:not-sr-only focus:fixed focus:left-8 focus:top-8 focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <div className="crt-power-on flex flex-1 flex-col">
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        <Casing />
      </body>
    </html>
  );
}
