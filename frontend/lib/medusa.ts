/**
 * Medusa Store API client.
 *
 * The backend runs in /backend. Set these in frontend/.env.local:
 *   MEDUSA_BACKEND_URL=http://localhost:9000
 *   NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
 */

const PUBLIC_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000';

/**
 * Turns a Medusa photo URL into a path on the shop itself. The server then
 * fetches it privately, whatever the public API address is.
 */
export function localImage(url: string): string {
  const path = `${PUBLIC_BACKEND_URL}/static/`;
  return url.startsWith(path) ? url.slice(PUBLIC_BACKEND_URL.length) : url;
}

/** The server can use a private address (Docker network), browsers cannot. */
export const MEDUSA_BACKEND_URL =
  typeof window === 'undefined'
    ? process.env.MEDUSA_BACKEND_URL || PUBLIC_BACKEND_URL
    : PUBLIC_BACKEND_URL;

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
  options?: { value: string; option?: { title?: string } }[];
  prices?: MedusaPrice[];
  calculated_price?: { calculated_amount: number; currency_code: string } | null;
  inventory_quantity?: number;
  manage_inventory?: boolean;
}

export interface MedusaProduct {
  id: string;
  title: string;
  subtitle: string | null;
  handle: string;
  description: string | null;
  thumbnail: string | null;
  images?: { url: string }[];
  categories?: { handle: string }[];
  metadata?: Record<string, unknown> | null;
  variants?: MedusaVariant[];
}

export interface MedusaRegion {
  id: string;
  name: string;
  currency_code: string;
  countries?: { iso_2: string; display_name: string }[];
  payment_providers?: { id: string }[];
}

export interface MedusaLineItem {
  id: string;
  variant_id: string | null;
  product_title: string;
  variant_title: string | null;
  product_handle?: string | null;
  thumbnail: string | null;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface MedusaCart {
  id: string;
  region_id?: string;
  email?: string | null;
  currency_code: string;
  items?: MedusaLineItem[];
  promotions?: { id: string; code: string }[];
  subtotal?: number;
  item_total?: number;
  discount_total?: number;
  shipping_total?: number;
  tax_total?: number;
  total?: number;
  shipping_methods?: { shipping_option_id: string; amount: number }[];
}

export interface MedusaShippingOption {
  id: string;
  name: string;
  amount?: number;
  price_type?: string;
  type?: { code?: string; label?: string };
  calculated_price?: { calculated_amount: number; currency_code: string } | null;
}

export interface MedusaOrder {
  id: string;
  display_id?: number;
  email?: string | null;
  currency_code: string;
  total: number;
  subtotal?: number;
  discount_total?: number;
  shipping_total?: number;
  items?: {
    id: string;
    product_title: string;
    variant_title: string | null;
    product_handle?: string | null;
    thumbnail?: string | null;
    quantity: number;
    unit_price: number;
    total: number;
  }[];
}

const PRODUCT_FIELDS =
  'id,title,subtitle,handle,description,thumbnail,images.url,metadata,variants.id,variants.title,variants.sku,variants.options.value,variants.options.option.title,categories.handle,variants.manage_inventory,+variants.inventory_quantity,variants.prices.amount,variants.prices.currency_code';

export async function storeFetch<T>(
  path: string,
  init: Omit<RequestInit, 'next'> & { revalidate?: number } = {}
): Promise<T> {
  const { revalidate, ...rest } = init;
  const response = await fetch(`${MEDUSA_BACKEND_URL}/store${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      'x-publishable-api-key': MEDUSA_PUBLISHABLE_KEY,
      ...(rest.headers ?? {}),
    },
    ...(revalidate !== undefined
      ? { next: { revalidate } }
      : { cache: 'no-store' as RequestCache }),
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message =
      (body && (body.message || body.error)) ||
      `Medusa ${path} failed (${response.status})`;
    throw new Error(message);
  }

  return body as T;
}

export async function fetchProducts(
  params: { limit?: number } = {}
): Promise<MedusaProduct[]> {
  const limit = params.limit ?? 100;
  const all: MedusaProduct[] = [];

  for (;;) {
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(all.length),
      order: '-created_at',
      fields: PRODUCT_FIELDS,
    });
    const { products, count } = await storeFetch<{ products: MedusaProduct[]; count: number }>(
      `/products?${query.toString()}`,
      { revalidate: 60 }
    );
    all.push(...products);
    if (!products.length || all.length >= count) return all;
  }
}

export async function fetchProductByHandle(
  handle: string
): Promise<MedusaProduct | null> {
  const { products } = await storeFetch<{ products: MedusaProduct[] }>(
    `/products?handle=${encodeURIComponent(handle)}&fields=${encodeURIComponent(PRODUCT_FIELDS)}`,
    { revalidate: 60 }
  );
  return products[0] ?? null;
}

export async function fetchRegions(): Promise<MedusaRegion[]> {
  const { regions } = await storeFetch<{ regions: MedusaRegion[] }>(
    '/regions'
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

export async function getCart(cartId: string): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(
    `/carts/${cartId}`
  );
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

export async function updateLineItem(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(
    `/carts/${cartId}/line-items/${lineId}`,
    {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    }
  );
  return cart;
}

export async function removeLineItem(
  cartId: string,
  lineId: string
): Promise<MedusaCart> {
  const result = await storeFetch<{
    cart?: MedusaCart;
    parent?: MedusaCart;
  }>(`/carts/${cartId}/line-items/${lineId}`, { method: 'DELETE' });
  return result.cart ?? result.parent ?? getCart(cartId);
}

export async function applyPromotion(
  cartId: string,
  code: string
): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(
    `/carts/${cartId}/promotions`,
    {
      method: 'POST',
      body: JSON.stringify({ promo_codes: [code] }),
    }
  );
  return cart;
}

export async function updateCart(
  cartId: string,
  data: Record<string, unknown>
): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(`/carts/${cartId}`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return cart;
}

export async function listShippingOptions(
  cartId: string
): Promise<MedusaShippingOption[]> {
  const { shipping_options } = await storeFetch<{
    shipping_options: MedusaShippingOption[];
  }>(`/shipping-options?cart_id=${encodeURIComponent(cartId)}`);
  return shipping_options ?? [];
}

export async function addShippingMethod(
  cartId: string,
  optionId: string
): Promise<MedusaCart> {
  const { cart } = await storeFetch<{ cart: MedusaCart }>(
    `/carts/${cartId}/shipping-methods`,
    {
      method: 'POST',
      body: JSON.stringify({ option_id: optionId }),
    }
  );
  return cart;
}

export async function createPaymentCollection(
  cartId: string
): Promise<{ id: string }> {
  const { payment_collection } = await storeFetch<{
    payment_collection: { id: string };
  }>('/payment-collections', {
    method: 'POST',
    body: JSON.stringify({ cart_id: cartId }),
  });
  return payment_collection;
}

export async function createPaymentSession(
  paymentCollectionId: string,
  providerId: string
): Promise<void> {
  await storeFetch(`/payment-collections/${paymentCollectionId}/payment-sessions`, {
    method: 'POST',
    body: JSON.stringify({ provider_id: providerId }),
  });
}

export async function completeCart(cartId: string): Promise<MedusaOrder> {
  const result = await storeFetch<
    { type: 'order'; order: MedusaOrder } | { type: 'cart'; cart: MedusaCart; error?: { message?: string } }
  >(`/carts/${cartId}/complete`, { method: 'POST' });

  if (result.type !== 'order') {
    throw new Error(
      (result as { error?: { message?: string } }).error?.message ||
        'Impossible de finaliser la commande.'
    );
  }
  return result.order;
}

export type TrackingStatus =
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'canceled';

export interface TrackedOrder {
  display_id: number;
  created_at: string;
  city: string | null;
  governorate: string | null;
  status: TrackingStatus;
}

/** Returns null when no order matches both the number and the phone. */
export async function trackOrder(
  orderNumber: string,
  phone: string
): Promise<TrackedOrder | null> {
  const response = await fetch(`${MEDUSA_BACKEND_URL}/store/order-tracking`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-publishable-api-key': MEDUSA_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ order_number: orderNumber, phone }),
  });
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok) throw new Error(`Tracking failed (${response.status})`);
  return ((await response.json()) as { order: TrackedOrder }).order;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  await storeFetch('/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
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
