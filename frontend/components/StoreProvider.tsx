'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { ONE_SIZE } from '@/lib/products';
import {
  STANDARD_SHIPPING_FEE,
  findVariant,
  formatTnd,
  type CategoryInfo,
  type Product,
} from '@/lib/products';
import {
  addLineItem,
  addShippingMethod,
  applyPromotion,
  completeCart,
  createCart,
  createPaymentCollection,
  createPaymentSession,
  fetchRegions,
  getCart,
  listShippingOptions,
  removeLineItem,
  updateCart,
  updateLineItem,
  type MedusaCart,
  type MedusaShippingOption,
} from '@/lib/medusa';
import { TRANSLATIONS, type Dictionary, type Lang } from '@/lib/i18n';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/site';

export interface CartItem {
  productId: string;
  variantId: string;
  lineId?: string;
  slug: string;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  paymentMethod: 'cod';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
}

export type InfoModalType = 'shipping' | 'returns' | 'whatsapp' | null;

export interface PlaceOrderInput {
  customerName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  email?: string;
  shipping: ShippingCode;
}

export type ShippingCode = 'standard' | 'express';

interface StoreContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
  /** Price formatted in the current language. */
  money: (amount: number) => string;
  products: Product[];
  categories: CategoryInfo[];
  /** False when the product API could not be reached. */
  online: boolean;
  getProductById: (id: string) => Product | undefined;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  discountTotal: number;
  shippingFee: number;
  /** Live fee for one delivery mode, or null when it is not offered. */
  getShippingFee: (code: ShippingCode) => number | null;
  appliedPromo: string | null;
  addToCart: (
    item: Omit<CartItem, 'quantity' | 'lineId' | 'variantId'> & { variantId?: string },
    quantity?: number
  ) => Promise<boolean>;
  updateCartQuantity: (index: number, delta: number) => Promise<void>;
  removeFromCart: (index: number) => Promise<void>;
  applyPromoCode: (code: string) => Promise<boolean>;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  orders: OrderRecord[];
  placeOrder: (order: PlaceOrderInput) => Promise<OrderRecord>;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  infoModal: InfoModalType;
  setInfoModal: (type: InfoModalType) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const CART_ID_KEY = 'tecommerce_cart_id_v2';
const WISHLIST_KEY = 'tecommerce_wishlist_v2';
const ORDERS_KEY = 'tecommerce_orders_v2';
const LANG_KEY = 'tecommerce_lang_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

/** Medusa reports missing stock as a plain message. */
function isStockError(error: unknown): boolean {
  return error instanceof Error && /inventory|stock/i.test(error.message);
}

function findShippingOption(
  options: MedusaShippingOption[],
  code: ShippingCode
): MedusaShippingOption | undefined {
  return options.find(
    (option) =>
      option.type?.code === code || option.name.toLowerCase().includes(code)
  );
}

function mapCartItems(cart: MedusaCart, products: Product[]): CartItem[] {
  return (cart.items ?? []).map((item) => {
    const product = products.find((p) =>
      p.variants.some((variant) => variant.id === item.variant_id)
    );
    const variant = product?.variants.find((v) => v.id === item.variant_id);
    return {
      productId: product?.id ?? item.variant_id ?? '',
      variantId: item.variant_id ?? '',
      lineId: item.id,
      slug: product?.slug ?? item.product_handle ?? '',
      name: product?.name ?? item.product_title,
      price: item.unit_price,
      size:
        variant?.size ??
        (/^default /i.test(item.variant_title ?? '') ? ONE_SIZE : (item.variant_title ?? '')),
      color: variant?.color ?? '',
      quantity: item.quantity,
    };
  });
}

export function StoreProvider({
  children,
  products,
  categories,
  online,
}: {
  children: React.ReactNode;
  products: Product[];
  categories: CategoryInfo[];
  online: boolean;
}) {
  const [lang, setLangState] = useState<Lang>('fr');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [discountTotal, setDiscountTotal] = useState(0);
  const [shippingOptions, setShippingOptions] = useState<MedusaShippingOption[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const money = useCallback((amount: number) => formatTnd(amount, lang), [lang]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const applyCartState = useCallback(
    (medusaCart: MedusaCart) => {
      setCartId(medusaCart.id);
      try {
        localStorage.setItem(CART_ID_KEY, medusaCart.id);
      } catch {
        // Ignore storage write errors
      }
      setCart(mapCartItems(medusaCart, products));
      setDiscountTotal(medusaCart.discount_total ?? 0);
      const promotionCode = medusaCart.promotions?.[0]?.code;
      setAppliedPromo(promotionCode ?? null);
    },
    [products]
  );

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      if (cancelled) return;
      try {
        const savedWish = localStorage.getItem(WISHLIST_KEY);
        if (savedWish) setWishlist(JSON.parse(savedWish));
        const savedOrders = localStorage.getItem(ORDERS_KEY);
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang === 'ar' || savedLang === 'fr') {
          setLangState(savedLang);
          document.documentElement.setAttribute('lang', savedLang);
          document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');
        }
        const savedCartId = localStorage.getItem(CART_ID_KEY);
        if (savedCartId) {
          try {
            const medusaCart = await getCart(savedCartId);
            if (!cancelled) applyCartState(medusaCart);
          } catch {
            try {
              localStorage.removeItem(CART_ID_KEY);
            } catch {
              // Ignore
            }
          }
        }
      } catch {
        // Ignore storage read errors
      }
      if (!cancelled) setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [applyCartState]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    document.documentElement.setAttribute('lang', nextLang);
    document.documentElement.setAttribute('dir', nextLang === 'ar' ? 'rtl' : 'ltr');
    try {
      localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // Ignore
    }
  }, []);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const cartIdPromiseRef = useRef<Promise<string> | null>(null);

  const ensureCart = useCallback(async (): Promise<string> => {
    if (cartId) return cartId;
    // Prevent concurrent calls (e.g. double-click) from creating two carts.
    if (!cartIdPromiseRef.current) {
      cartIdPromiseRef.current = (async () => {
        const regions = await fetchRegions();
        const region = regions.find((r) => r.currency_code === 'tnd') ?? regions[0];
        if (!region) throw new Error('Aucune région de vente configurée.');
        const created = await createCart(region.id);
        applyCartState(created);
        return created.id;
      })().finally(() => {
        cartIdPromiseRef.current = null;
      });
    }
    return cartIdPromiseRef.current;
  }, [cartId, applyCartState]);

  const addToCart = useCallback(
    async (
      item: Omit<CartItem, 'quantity' | 'lineId' | 'variantId'> & { variantId?: string },
      quantity = 1
    ) => {
      try {
        const product = getProductById(item.productId);
        const variantId =
          item.variantId ??
          (product ? findVariant(product, item.size, item.color)?.id : undefined);
        if (!variantId) throw new Error('Variant not found');
        const id = await ensureCart();
        const updated = await addLineItem(id, variantId, quantity);
        applyCartState(updated);
        return true;
      } catch (error) {
        console.error('Add to cart failed:', error);
        showToast(isStockError(error) ? t.stockFailed : t.cartFailed);
        return false;
      }
    },
    [applyCartState, ensureCart, getProductById, showToast, t]
  );

  const removeFromCart = useCallback(
    async (index: number) => {
      const item = cart[index];
      if (!item || !cartId || !item.lineId) return;
      try {
        const updated = await removeLineItem(cartId, item.lineId);
        applyCartState(updated);
      } catch (error) {
        console.error('Cart update failed:', error);
        showToast(isStockError(error) ? t.stockFailed : t.cartUpdateFailed);
      }
    },
    [applyCartState, cart, cartId, showToast, t]
  );

  const updateCartQuantity = useCallback(
    async (index: number, delta: number) => {
      const item = cart[index];
      if (!item || !cartId || !item.lineId) return;
      const nextQuantity = item.quantity + delta;
      if (nextQuantity <= 0) {
        await removeFromCart(index);
        return;
      }
      try {
        const updated = await updateLineItem(cartId, item.lineId, nextQuantity);
        applyCartState(updated);
      } catch (error) {
        console.error('Cart update failed:', error);
        showToast(isStockError(error) ? t.stockFailed : t.cartUpdateFailed);
      }
    },
    [applyCartState, cart, cartId, removeFromCart, showToast, t]
  );

  const applyPromoCode = useCallback(
    async (code: string): Promise<boolean> => {
      try {
        const id = await ensureCart();
        const normalized = code.trim().toUpperCase();
        const updated = await applyPromotion(id, normalized);
        applyCartState(updated);
        // Medusa can answer 200 without attaching a code it does not accept.
        return Boolean(
          updated.promotions?.some((p) => p.code?.toUpperCase() === normalized)
        );
      } catch {
        return false;
      }
    },
    [applyCartState, ensureCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setCartId(null);
    setDiscountTotal(0);
    setShippingOptions([]);
    setAppliedPromo(null);
    try {
      localStorage.removeItem(CART_ID_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlist.includes(productId);
      setWishlist((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
      showToast(exists ? t.wishRemoved : t.wishAdded);
    },
    [wishlist, showToast, t]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  // Delivery prices depend on the cart total, so ask Medusa again on each change.
  useEffect(() => {
    if (!cartId || cartSubtotal === 0) return;
    let cancelled = false;
    listShippingOptions(cartId)
      .then((options) => {
        if (!cancelled) setShippingOptions(options);
      })
      .catch((error) => console.error('Shipping options failed:', error));
    return () => {
      cancelled = true;
    };
  }, [cartId, cartSubtotal, discountTotal]);

  const getShippingFee = useCallback(
    (code: ShippingCode): number | null => {
      const option = findShippingOption(shippingOptions, code);
      if (option) return option.amount ?? null;
      if (code === 'express') return null;
      // Options not loaded yet: same rule as the backend.
      return cartSubtotal - discountTotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    },
    [shippingOptions, cartSubtotal, discountTotal]
  );

  const shippingFee = cartSubtotal === 0 ? 0 : getShippingFee('standard') ?? 0;

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<OrderRecord> => {
      const id = await ensureCart();
      const [firstName, ...restName] = input.customerName.trim().split(/\s+/);
      const lastName = restName.join(' ') || firstName;
      const addressData = {
        first_name: firstName,
        last_name: lastName,
        address_1: input.address,
        city: input.city,
        province: input.governorate,
        country_code: 'tn',
        phone: input.phone,
      };

      await updateCart(id, {
        email: input.email || `client-${input.phone.replace(/\s+/g, '')}@tecommerce.tn`,
        shipping_address: addressData,
        billing_address: addressData,
        metadata: {
          payment_method: 'cod',
          customer_name: input.customerName,
          phone: input.phone,
        },
      });

      const option = findShippingOption(await listShippingOptions(id), input.shipping);
      if (!option) throw new Error('Shipping option not available');
      await addShippingMethod(id, option.id);

      const regions = await fetchRegions();
      const providerId =
        regions.flatMap((r) => r.payment_providers ?? [])[0]?.id ??
        'pp_system_default';

      const paymentCollection = await createPaymentCollection(id);
      await createPaymentSession(paymentCollection.id, providerId);
      const order = await completeCart(id);

      const currentItems = cart;
      const record: OrderRecord = {
        id: order.display_id ? String(order.display_id) : order.id,
        createdAt: new Date().toISOString(),
        customerName: input.customerName,
        phone: input.phone,
        governorate: input.governorate,
        city: input.city,
        address: input.address,
        paymentMethod: 'cod',
        items: currentItems,
        subtotal: cartSubtotal,
        discount: order.discount_total ?? discountTotal,
        shippingFee: order.shipping_total ?? option.amount ?? 0,
        total: order.total,
      };

      setOrders((prev) => [record, ...prev]);
      clearCart();
      return record;
    },
    [
      cart,
      cartSubtotal,
      clearCart,
      discountTotal,
      ensureCart,
    ]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      lang,
      setLang,
      t,
      money,
      products,
      categories,
      online,
      getProductById,
      cart,
      cartCount,
      cartSubtotal,
      discountTotal,
      shippingFee,
      getShippingFee,
      appliedPromo,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      applyPromoCode,
      clearCart,
      wishlist,
      toggleWishlist,
      isInWishlist,
      orders,
      placeOrder,
      isCartOpen,
      setCartOpen,
      isWishlistOpen,
      setWishlistOpen,
      isAccountOpen,
      setAccountOpen,
      infoModal,
      setInfoModal,
      toast,
      showToast,
    }),
    [
      lang,
      setLang,
      t,
      money,
      products,
      categories,
      online,
      getProductById,
      cart,
      cartCount,
      cartSubtotal,
      discountTotal,
      shippingFee,
      getShippingFee,
      appliedPromo,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      applyPromoCode,
      clearCart,
      wishlist,
      toggleWishlist,
      isInWishlist,
      orders,
      placeOrder,
      isCartOpen,
      isWishlistOpen,
      isAccountOpen,
      infoModal,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
