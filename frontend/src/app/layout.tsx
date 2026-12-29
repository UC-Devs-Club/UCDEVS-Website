import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { site, indexable, siteUrl } from '@/lib/site';
import './globals.css';

// Fonts are self-hosted from npm (@fontsource-variable/*) so builds work offline and in Docker.
// The "standard" files carry both the weight and width axes.
const archivo = localFont({
  src: '../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  display: 'swap',
});

const martian = localFont({
  src: '../../node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-standard-normal.woff2',
  variable: '--font-martian',
  weight: '100 800',
  display: 'swap',
});

export const metadata: Metadata = {
  // Public address of the site, so social-share images get absolute URLs.
  metadataBase: new URL(siteUrl),
  // Staging and laptops: keep pages out of search results even if a crawler finds them.
  ...(indexable ? {} : { robots: { index: false, follow: false } }),
  title: {
    default: `${site.name} | University of Canberra`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${archivo.variable} ${martian.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* 12-column guides, aligned to the content container */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
          <div className="mx-auto h-full max-w-7xl px-5 md:px-10">
            <div className="grid-guides h-full border-l border-white/[.045]" />
          </div>
        </div>
        <a
          href="#main"
          className="sr-only z-50 bg-acid px-3 py-2 text-void focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
