'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  getProductById,
} from '@/lib/products';
import { TRANSLATIONS, type Lang } from '@/lib/i18n';

export interface CartItem {
  productId: string;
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
  paymentMethod: 'cod' | 'konnect';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  status: 'Confirmée' | 'En préparation' | 'En livraison' | 'Livrée';
}

export type InfoModalType = 'shipping' | 'returns' | 'whatsapp' | 'instagram' | null;

interface StoreContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof TRANSLATIONS)['fr'] | (typeof TRANSLATIONS)['ar'];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  shippingFee: number;
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateCartQuantity: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  orders: OrderRecord[];
  placeOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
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

const DEFAULT_CART: CartItem[] = [
  {
    productId: 'prod-hoodie-480',
    slug: 'hoodie-heavyweight-480g',
    name: 'Hoodie Heavyweight 480g',
    price: 149,
    size: 'L',
    color: 'Noir Charbon',
    quantity: 1,
  },
  {
    productId: 'prod-serum-vitc',
    slug: 'serum-eclat-vitamine-c-15',
    name: 'Sérum Éclat Vitamine C 15%',
    price: 79,
    size: '30 ml',
    color: 'Ambre Pur',
    quantity: 1,
  },
];

const DEFAULT_ORDERS: OrderRecord[] = [
  {
    id: 'KZ-8410',
    createdAt: '12 Déc 2026',
    customerName: 'Amine Ben Ali',
    phone: '52 123 456',
    governorate: 'Tunis',
    city: 'La Marsa',
    address: '14 Rue Habib Bourguiba',
    paymentMethod: 'cod',
    items: [
      {
        productId: 'prod-casque-anc',
        slug: 'casque-studio-anc-pro',
        name: 'Casque Studio ANC Pro',
        price: 329,
        size: 'Unique',
        color: 'Noir Charbon',
        quantity: 1,
      },
    ],
    subtotal: 329,
    discount: 0,
    shippingFee: 0,
    total: 329,
    status: 'En livraison',
  },
];

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART);
  const [wishlist, setWishlist] = useState<string[]>(['prod-hoodie-480']);
  const [orders, setOrders] = useState<OrderRecord[]>(DEFAULT_ORDERS);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const savedCart = localStorage.getItem('tecommerce_cart_v1');
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedWish = localStorage.getItem('tecommerce_wishlist_v1');
        if (savedWish) setWishlist(JSON.parse(savedWish));
        const savedOrders = localStorage.getItem('tecommerce_orders_v1');
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        const savedLang = localStorage.getItem('tecommerce_lang_v1');
        if (savedLang === 'ar' || savedLang === 'fr') {
          setLangState(savedLang);
          document.documentElement.setAttribute('lang', savedLang);
          document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');
        }
      } catch {
        // Ignore storage read errors
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('tecommerce_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('tecommerce_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('tecommerce_orders_v1', JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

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
      localStorage.setItem('tecommerce_lang_v1', nextLang);
    } catch {
      // Ignore
    }
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
      const stock = getProductById(item.productId)?.stockCount;
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
        );
        if (idx > -1) {
          const nextQuantity = Math.min(
            stock ?? Number.POSITIVE_INFINITY,
            prev[idx].quantity + quantity
          );
          if (nextQuantity === prev[idx].quantity) return prev;
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: nextQuantity };
          return next;
        }
        return [
          ...prev,
          { ...item, quantity: Math.max(1, Math.min(stock ?? Number.POSITIVE_INFINITY, quantity)) },
        ];
      });
      showToast(`${item.name} ajouté au panier`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) => {
          if (idx !== index) return item;
          const stock = getProductById(item.productId)?.stockCount;
          const nextQuantity = Math.min(
            stock ?? Number.POSITIVE_INFINITY,
            item.quantity + delta
          );
          return { ...item, quantity: nextQuantity };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlist.includes(productId);
      setWishlist((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
      showToast(exists ? 'Retiré des favoris' : 'Ajouté aux favoris');
    },
    [wishlist, showToast]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const placeOrder = useCallback(
    (orderData: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>): OrderRecord => {
      const randomNum = 8500 + Math.floor(Math.random() * 1400);
      const newOrder: OrderRecord = {
        ...orderData,
        id: `KZ-${randomNum}`,
        createdAt: new Date().toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        status: 'Confirmée',
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    []
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const shippingFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartSubtotal]);

  const t = TRANSLATIONS[lang];

  const value = useMemo<StoreContextValue>(
    () => ({
      lang,
      setLang,
      t,
      cart,
      cartCount,
      cartSubtotal,
      shippingFee,
      addToCart,
      updateCartQuantity,
      removeFromCart,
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
      cart,
      cartCount,
      cartSubtotal,
      shippingFee,
      addToCart,
      updateCartQuantity,
      removeFromCart,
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
