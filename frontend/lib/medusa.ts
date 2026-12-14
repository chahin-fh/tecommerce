/**
 * Medusa Store API client for the storefront.
 *
 * The backend runs in /backend. Set these in frontend/.env.local:
 *   MEDUSA_BACKEND_URL=http://localhost:9000
 *   NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
 */

export const MEDUSA_BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  'http://localhost:9000';

export const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? '';

export interface MedusaPrice {
  amount: number;
  currency_code: string;
}

export interface MedusaVariant {
  id: string;
  title: string;
  sku: string | null;
  prices?: MedusaPrice[];
  calculated_price?: { calculated_amount: number; currency_code: string } | null;
  inventory_quantity?: number;
}

export interface MedusaProduct {
  id: string;
  title: string;
  subtitle: string | null;
  handle: string;
  description: string | null;
  thumbnail: string | null;
  images?: { url: string }[];
  metadata?: Record<string, unknown> | null;
  variants?: MedusaVariant[];
}

export interface MedusaRegion {
  id: string;
  name: string;
  currency_code: string;
  countries?: { iso_2: string; display_name: string }[];
}

export interface MedusaCart {
  id: string;
  total: number;
  currency_code: string;
  items?: { id: string; title: string; quantity: number; unit_price: number }[];
}

const PRODUCT_FIELDS =
  'id,title,subtitle,handle,description,thumbnail,images.url,metadata,variants.id,variants.title,variants.sku,variants.prices.amount,variants.prices.currency_code';

async function storeFetch<T>(
  path: string,
  init: RequestInit & { revalidate?: number } = {}
): Promise<T> {
  const { revalidate, ...rest } = init;
  const response = await fetch(`${MEDUSA_BACKEND_URL}/store${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      'x-publishable-api-key': MEDUSA_PUBLISHABLE_KEY,
      ...(rest.headers ?? {}),
    },
    next: revalidate ? { revalidate } : undefined,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Medusa ${path} failed (${response.status}): ${body}`);
  }

  return (await response.json()) as T;
}

export async function fetchProducts(params: {
  limit?: number;
  categoryHandle?: string;
} = {}): Promise<MedusaProduct[]> {
  const query = new URLSearchParams({
    limit: String(params.limit ?? 100),
    fields: PRODUCT_FIELDS,
  });
  if (params.categoryHandle) {
    query.set('category_id', params.categoryHandle);
  }

  const { products } = await storeFetch<{ products: MedusaProduct[] }>(
    `/products?${query.toString()}`,
    { revalidate: 60 }
  );
  return products;
}

export async function fetchProductByHandle(
  handle: string
): Promise<MedusaProduct | null> {
  const { products } = await storeFetch<{ products: MedusaProduct[] }>(
    `/products?handle=${encodeURIComponent(handle)}&fields=${PRODUCT_FIELDS}`,
    { revalidate: 60 }
  );
  return products[0] ?? null;
}

export async function fetchRegions(): Promise<MedusaRegion[]> {
  const { regions } = await storeFetch<{ regions: MedusaRegion[] }>(
    '/regions',
    { revalidate: 300 }
  );
  return regions;
}

export async function createCart(regionId: string): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>('/carts', {
    method: 'POST',
    body: JSON.stringify({ region_id: regionId }),
  });
  return cart;
}

export async function addLineItem(
  cartId: string,
  variantId: string,
  quantity = 1
): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(
    `/carts/${cartId}/line-items`,
    {
      method: 'POST',
      body: JSON.stringify({ variant_id: variantId, quantity }),
    }
  );
  return cart;
}

/** Lowest variant price in TND. Medusa v2 returns decimal amounts. */
export function getProductPrice(product: MedusaProduct): number | null {
  const amounts =
    product.variants
      ?.flatMap((variant) => variant.prices ?? [])
      .filter((price) => price.currency_code === 'tnd')
      .map((price) => price.amount) ?? [];
  return amounts.length ? Math.min(...amounts) : null;
}
