import { NextResponse } from 'next/server';
import {
  fetchProductByHandle,
  fetchProducts,
  getProductPrice,
} from '@/lib/medusa';
import { PRODUCTS } from '@/lib/products';

export const revalidate = 60;

/**
 * Live catalog from the Medusa backend, shaped like the storefront Product type.
 * GET /api/products          -> all products
 * GET /api/products?handle=x -> one product
 */
export async function GET(request: Request) {
  const handle = new URL(request.url).searchParams.get('handle');

  try {
    const medusaProducts = handle
      ? [await fetchProductByHandle(handle)].filter((p) => p !== null)
      : await fetchProducts();

    const products = medusaProducts.map((product) => {
      const local = PRODUCTS.find((p) => p.slug === product.handle);
      return {
        id: product.id,
        slug: product.handle,
        name: product.title,
        nameAr: (product.metadata?.title_ar as string) ?? local?.nameAr ?? '',
        category: (product.metadata?.category as string) ?? local?.category,
        price: getProductPrice(product),
        badge: local?.badge ?? null,
        stockCount: local?.stockCount ?? null,
        rating: (product.metadata?.rating as number) ?? local?.rating ?? null,
        reviewCount:
          (product.metadata?.review_count as number) ?? local?.reviewCount ?? null,
        description: product.description,
        specs: (product.metadata?.specs as string) ?? null,
        isBestSeller: Boolean(product.metadata?.best_seller),
        isNew: Boolean(product.metadata?.is_new),
        isFlashSale: Boolean(product.metadata?.flash_sale),
        images: product.images?.map((image) => image.url) ?? [],
        thumbnail: product.thumbnail,
        variants:
          product.variants?.map((variant) => ({
            id: variant.id,
            title: variant.title,
            sku: variant.sku,
          })) ?? [],
      };
    });

    return NextResponse.json({ products, source: 'medusa' });
  } catch (error) {
    return NextResponse.json(
      {
        products: PRODUCTS,
        source: 'local',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    );
  }
}
