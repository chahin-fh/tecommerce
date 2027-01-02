import type { Metadata, Viewport } from 'next';
import { Alexandria, Archivo } from 'next/font/google';
import { connection } from 'next/server';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { getCatalog } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

const alexandria = Alexandria({
  subsets: ['arabic'],
  variable: '--font-alexandria',
  display: 'swap',
});

const description =
  'Streetwear épais, soins clean, audio minimaliste et objets de déco, livrés partout en Tunisie. Paiement à la livraison.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'tecommerce | Concept store en Tunisie',
    template: '%s | tecommerce',
  },
  description,
  openGraph: {
    title: 'tecommerce | Concept store en Tunisie',
    description,
    type: 'website',
    siteName: 'tecommerce',
    locale: 'fr_TN',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#161412',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Render on request: the product API does not exist while the image is built,
  // and a page saved then would show an empty store. Products stay cached 60 s.
  await connection();
  const { products, categories, online } = await getCatalog();

  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${archivo.variable} ${alexandria.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-paper text-ink font-sans antialiased selection:bg-accent selection:text-on-accent"
        suppressHydrationWarning
      >
        <StoreProvider products={products} categories={categories} online={online}>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
