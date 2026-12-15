import type { Metadata } from 'next';
import { Poppins, Plus_Jakarta_Sans, Cairo, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { getCatalog } from '@/lib/catalog';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cairo',
  display: 'swap',
});

const sourceCode = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-source-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'tecommerce — Concept Store Tunisie',
  description:
    'Streetwear heavyweight, soins clean, audio minimaliste et objets de décoration sélectionnés pour le quotidien en Tunisie.',
  openGraph: {
    title: 'tecommerce — Concept Store Tunisie',
    description:
      'Streetwear heavyweight, soins clean, audio minimaliste et objets de décoration sélectionnés pour le quotidien en Tunisie.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'tecommerce — Concept Store Tunisie',
    description:
      'Streetwear heavyweight, soins clean, audio minimaliste et objets de décoration sélectionnés pour le quotidien en Tunisie.',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { products, categories } = await getCatalog();

  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${poppins.variable} ${jakarta.variable} ${cairo.variable} ${sourceCode.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-accent selection:text-on-accent" suppressHydrationWarning>
        <StoreProvider products={products} categories={categories}>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
