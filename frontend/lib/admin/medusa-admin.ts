import { MEDUSA_BACKEND_URL } from '@/lib/medusa';
import { getTotalStock } from './labels';

/**
 * Server-side client for the Medusa Admin API.
 * It logs in with the backend admin user from env and caches the token in memory.
 */

const PRODUCT_FIELDS =
  'id,title,subtitle,handle,status,thumbnail,created_at,metadata,variants.id,variants.title,variants.sku,variants.manage_inventory,variants.inventory_items.inventory.location_levels.stocked_quantity,variants.inventory_items.inventory.location_levels.reserved_quantity,variants.prices.id,variants.prices.amount,variants.prices.currency_code';

const ORDER_FIELDS =
  'id,display_id,status,payment_status,fulfillment_status,total,subtotal,discount_total,shipping_total,tax_total,currency_code,email,created_at,metadata,*items,*shipping_address,*billing_address';

export interface AdminVariantPrice {
  id?: string;
  amount: number;
  currency_code: string;
  rules?: Record<string, unknown>;
}

export interface AdminVariant {
  id: string;
  title: string;
  sku: string | null;
  manage_inventory?: boolean;
  inventory_items?: {
    inventory?: {
      location_levels?: { stocked_quantity?: number; reserved_quantity?: number }[];
    };
  }[];
  prices?: AdminVariantPrice[];
}

export interface AdminProduct {
  id: string;
  title: string;
  subtitle?: string | null;
  handle: string;
  status: string;
  thumbnail: string | null;
  created_at?: string;
  metadata?: Record<string, unknown> | null;
  variants?: AdminVariant[];
}

export interface AdminOrderItem {
  id: string;
  title?: string | null;
  product_title?: string | null;
  product_handle?: string | null;
  variant_title?: string | null;
  variant?: { title?: string | null } | null;
  thumbnail?: string | null;
  quantity: number;
  unit_price?: number;
  total?: number;
}

export interface AdminAddress {
  first_name?: string | null;
  last_name?: string | null;
  address_1?: string | null;
  address_2?: string | null;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  phone?: string | null;
  country_code?: string | null;
}

export interface AdminOrder {
  id: string;
  display_id?: number;
  status: string;
  payment_status?: string;
  fulfillment_status?: string;
  total: number;
  subtotal?: number;
  discount_total?: number;
  shipping_total?: number;
  tax_total?: number;
  currency_code: string;
  email?: string | null;
  created_at?: string;
  metadata?: Record<string, unknown> | null;
  items?: AdminOrderItem[];
  shipping_address?: AdminAddress | null;
  billing_address?: AdminAddress | null;
}

export interface AdminPromotion {
  id: string;
  code: string;
  status: string;
  type?: string;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface ProductUpdateInput {
  status?: 'published' | 'draft';
  price?: number;
  stockCount?: number;
  originalPrice?: number | null;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFlashSale?: boolean;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAdminToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  const email = process.env.MEDUSA_ADMIN_EMAIL ?? '';
  const password = process.env.MEDUSA_ADMIN_PASSWORD ?? '';
  if (!email || !password) {
    throw new Error(
      'Admin backend login is not configured. Set MEDUSA_ADMIN_EMAIL and MEDUSA_ADMIN_PASSWORD in frontend/.env.local.'
    );
  }

  const response = await fetch(`${MEDUSA_BACKEND_URL}/auth/user/emailpass`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  });

  const text = await response.text();
  let body: { token?: string; message?: string } = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    // Non-JSON response, handled below.
  }

  if (!response.ok || !body.token) {
    throw new Error(
      body.message ||
        'Medusa admin login failed. Check MEDUSA_ADMIN_EMAIL and MEDUSA_ADMIN_PASSWORD.'
    );
  }

  cachedToken = { token: body.token, expiresAt: Date.now() + 10 * 60 * 1000 };
  return body.token;
}

async function adminFetch<T>(
  path: string,
  init: RequestInit = {},
  retried = false
): Promise<T> {
  const token = await getAdminToken();
  const response = await fetch(`${MEDUSA_BACKEND_URL}/admin${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (response.status === 401 && !retried) {
    cachedToken = null;
    await getAdminToken(true);
    return adminFetch<T>(path, init, true);
  }

  const text = await response.text();
  let body: unknown = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = {};
  }

  if (!response.ok) {
    const err = body as { message?: string; error?: string };
    throw new Error(
      err.message || err.error || `Medusa admin request failed (${response.status})`
    );
  }

  return body as T;
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const { products } = await adminFetch<{ products: AdminProduct[] }>(
    `/products?limit=200&fields=${encodeURIComponent(PRODUCT_FIELDS)}`
  );
  return products ?? [];
}

export async function getAdminProduct(id: string): Promise<AdminProduct> {
  const { product } = await adminFetch<{ product: AdminProduct }>(
    `/products/${encodeURIComponent(id)}?fields=${encodeURIComponent(PRODUCT_FIELDS)}`
  );
  return product;
}

export async function updateAdminProduct(
  id: string,
  input: ProductUpdateInput
): Promise<AdminProduct> {
  const current = await getAdminProduct(id);
  const metadata: Record<string, unknown> = { ...(current.metadata ?? {}) };

  if (input.originalPrice !== undefined) metadata.original_price = input.originalPrice;
  if (input.isNew !== undefined) metadata.is_new = input.isNew;
  if (input.isBestSeller !== undefined) metadata.best_seller = input.isBestSeller;
  if (input.isFlashSale !== undefined) metadata.flash_sale = input.isFlashSale;

  const productBody: Record<string, unknown> = { metadata };
  if (input.status) productBody.status = input.status;

  await adminFetch(`/products/${encodeURIComponent(id)}`, {
    method: 'POST',
    body: JSON.stringify(productBody),
  });

  if (input.price !== undefined) {
    const price = input.price;
    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Le prix doit être un nombre positif.');
    }
    for (const variant of current.variants ?? []) {
      const otherPrices = (variant.prices ?? [])
        .filter((p) => p.currency_code !== 'tnd')
        .map((p) => ({ amount: p.amount, currency_code: p.currency_code }));
      await adminFetch(
        `/products/${encodeURIComponent(id)}/variants/${encodeURIComponent(variant.id)}`,
        {
          method: 'POST',
          body: JSON.stringify({
            prices: [...otherPrices, { amount: price, currency_code: 'tnd' }],
          }),
        }
      );
    }
  }

  if (input.stockCount !== undefined) {
    await setVariantStock(id, input.stockCount);
  }

  return getAdminProduct(id);
}

/** Sets the real Medusa stock of every variant, which is what checkout enforces. */
async function setVariantStock(productId: string, quantity: number): Promise<void> {
  const fields = encodeURIComponent('id,+variants.inventory_items.inventory_item_id');
  const { product } = await adminFetch<{
    product: { variants?: { inventory_items?: { inventory_item_id: string }[] }[] };
  }>(`/products/${encodeURIComponent(productId)}?fields=${fields}`);

  const itemIds = new Set(
    (product.variants ?? []).flatMap((variant) =>
      (variant.inventory_items ?? []).map((item) => item.inventory_item_id)
    )
  );

  for (const itemId of itemIds) {
    const base = `/inventory-items/${encodeURIComponent(itemId)}/location-levels`;
    const { inventory_levels } = await adminFetch<{
      inventory_levels: { location_id: string; reserved_quantity?: number }[];
    }>(base);
    const level = inventory_levels?.[0];
    if (!level) {
      // A product created in Medusa Admin has no stock line until one is added.
      const { stock_locations } = await adminFetch<{ stock_locations: { id: string }[] }>(
        '/stock-locations?limit=1'
      );
      if (!stock_locations?.[0]) throw new Error('Aucun entrepôt dans Medusa.');
      await adminFetch(base, {
        method: 'POST',
        body: JSON.stringify({ location_id: stock_locations[0].id, stocked_quantity: quantity }),
      });
      continue;
    }
    // Units reserved by open orders are still on the shelf.
    await adminFetch(`${base}/${encodeURIComponent(level.location_id)}`, {
      method: 'POST',
      body: JSON.stringify({ stocked_quantity: quantity + (level.reserved_quantity ?? 0) }),
    });
  }
}

export async function listAdminOrders(): Promise<AdminOrder[]> {
  const { orders } = await adminFetch<{ orders: AdminOrder[] }>(
    `/orders?limit=100&order=-created_at&fields=${ORDER_FIELDS}`
  );
  return orders ?? [];
}

export async function cancelAdminOrder(id: string): Promise<AdminOrder> {
  const { order } = await adminFetch<{ order: AdminOrder }>(
    `/orders/${encodeURIComponent(id)}/cancel?fields=${ORDER_FIELDS}`,
    { method: 'POST', body: JSON.stringify({}) }
  );
  return order;
}

export async function listAdminPromotions(): Promise<AdminPromotion[]> {
  const { promotions } = await adminFetch<{ promotions: AdminPromotion[] }>(
    '/promotions?limit=100&fields=id,code,status,type,starts_at,ends_at'
  );
  return promotions ?? [];
}

export interface AdminOverview {
  products: AdminProduct[];
  orders: AdminOrder[];
  promotions: AdminPromotion[];
  revenue: number;
  orderCount: number;
  openOrders: number;
  lowStock: AdminProduct[];
  publishedCount: number;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [products, orders, promotions] = await Promise.all([
    listAdminProducts(),
    listAdminOrders(),
    listAdminPromotions().catch(() => [] as AdminPromotion[]),
  ]);

  const activeOrders = orders.filter((order) => order.status !== 'canceled');
  const revenue = activeOrders.reduce((sum, order) => sum + (order.total ?? 0), 0);
  const openOrders = activeOrders.filter(
    (order) =>
      order.fulfillment_status !== 'fulfilled' &&
      order.fulfillment_status !== 'canceled' &&
      order.fulfillment_status !== 'partially_fulfilled'
  ).length;
  const lowStock = products.filter((product) => {
    const stock = getTotalStock(product);
    return stock !== null && stock <= 5;
  });
  const publishedCount = products.filter(
    (product) => product.status === 'published'
  ).length;

  return {
    products,
    orders,
    promotions,
    revenue,
    orderCount: activeOrders.length,
    openOrders,
    lowStock,
    publishedCount,
  };
}
