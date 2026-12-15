import { NextResponse } from 'next/server';
import { getCatalog, getProductBySlug } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

/**
 * Live catalog from the Medusa backend.
 * GET /api/products          -> all products
 * GET /api/products?handle=x -> one product
 */
export async function GET(request: Request) {
  const handle = new URL(request.url).searchParams.get('handle');

  try {
    if (handle) {
      const product = await getProductBySlug(handle);
      return NextResponse.json({
        products: product ? [product] : [],
        source: 'medusa',
      });
    }

    const { products, categories } = await getCatalog();
    return NextResponse.json({ products, categories, source: 'medusa' });
  } catch (error) {
    return NextResponse.json(
      {
        products: [],
        source: 'medusa',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 502 }
    );
  }
}
