import { notFound } from 'next/navigation';
import { PRODUCTS, getProductBySlug } from '@/lib/products';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Key on the slug so gallery/size/color/quantity state is reset when navigating
  // from one product page to another. Without it, React reuses the component and
  // keeps the previous product's selections.
  return <ProductDetailClient key={product.slug} product={product} />;
}
