import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopClient } from '@/components/ShopClient';
import { CATEGORY_DEFINITIONS } from '@/lib/products';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category } = await searchParams;
  const match = CATEGORY_DEFINITIONS.find((c) => c.key === category);
  return {
    title: match?.name ?? 'Boutique',
    description: match
      ? `${match.name} : ${match.subtitle}. Livraison partout en Tunisie, paiement à la livraison.`
      : undefined,
    alternates: { canonical: match ? `/shop?category=${match.key}` : '/shop' },
  };
}

export default function ShopPage() {
  return (
    <Suspense>
      <ShopClient />
    </Suspense>
  );
}
