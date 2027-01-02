'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { FREE_SHIPPING_THRESHOLD, formatWhatsappNumber, whatsappLink } from '@/lib/site';
import { fmt } from '@/lib/i18n';
import { useStore } from './StoreProvider';
import { CartLines } from './CartLines';
import { OrderTracking } from './OrderTracking';
import { Panel } from './Panel';

export function GlobalDrawers() {
  const {
    t,
    isCartOpen,
    setCartOpen,
    isWishlistOpen,
    setWishlistOpen,
    isAccountOpen,
    setAccountOpen,
    infoModal,
    setInfoModal,
    toast,
    cart,
  } = useStore();

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-center"
          >
            <p role="status" className="rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white shadow-lg">
              {toast}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Panel
        open={isCartOpen}
        onClose={() => setCartOpen(false)}
        title={t.yourCart}
        footer={cart.length > 0 ? <CartFooter /> : undefined}
      >
        {cart.length === 0 ? (
          <Empty title={t.emptyCart} text={t.emptyCartSub} onNavigate={() => setCartOpen(false)} />
        ) : (
          <>
            <FreeShippingMeter />
            <CartLines onNavigate={() => setCartOpen(false)} />
          </>
        )}
      </Panel>

      <Panel open={isWishlistOpen} onClose={() => setWishlistOpen(false)} title={t.wishlist}>
        <Wishlist />
      </Panel>

      <Panel open={isAccountOpen} onClose={() => setAccountOpen(false)} title={t.trackTitle}>
        <OrderTracking />
      </Panel>

      <Panel
        open={infoModal !== null}
        onClose={() => setInfoModal(null)}
        side="center"
        title={
          infoModal === 'returns'
            ? t.infoReturns
            : infoModal === 'whatsapp'
            ? t.infoWhatsapp
            : t.infoShipping
        }
      >
        {infoModal === 'shipping' && (
          <div className="flex flex-col gap-4 leading-relaxed">
            <p>{t.infoShippingText}</p>
            <ul className="divide-y divide-line border-y border-line">
              {[t.infoShipping1, t.infoShipping2, t.infoShipping3, t.infoShipping4].map((line) => (
                <li key={line} className="py-3">{line}</li>
              ))}
            </ul>
          </div>
        )}
        {infoModal === 'returns' && (
          <div className="flex flex-col gap-4 leading-relaxed">
            <p>{t.infoReturnsText}</p>
            <p>{t.infoReturnsText2}</p>
          </div>
        )}
        {infoModal === 'whatsapp' && <WhatsappForm />}
      </Panel>
    </>
  );
}

function Empty({ title, text, onNavigate }: { title: string; text: string; onNavigate: () => void }) {
  const { t } = useStore();
  return (
    <div className="flex h-full min-h-80 flex-col items-start justify-center gap-3">
      <p className="display text-2xl">{title}</p>
      <p className="text-mute">{text}</p>
      <Link href="/shop" onClick={onNavigate} className="btn btn-ink mt-3">
        {t.explore}
      </Link>
    </div>
  );
}

function FreeShippingMeter() {
  const { t, money, cartSubtotal, discountTotal } = useStore();
  const amount = cartSubtotal - discountTotal;
  const left = FREE_SHIPPING_THRESHOLD - amount;
  return (
    <div className="mb-6 rounded-md bg-stone p-4">
      <p className="mb-2.5 text-[15px] font-medium">
        {left > 0 ? fmt(t.freeShippingLeft, { amount: money(left) }) : t.freeShippingDone}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${Math.min(100, (amount / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
        />
      </div>
    </div>
  );
}

function CartFooter() {
  const { t, money, cartSubtotal, discountTotal, shippingFee, setCartOpen } = useStore();
  return (
    <div className="flex flex-col gap-2">
      {discountTotal > 0 && (
        <div className="flex justify-between text-[15px] text-success">
          <span>{t.discount}</span>
          <span className="tabular-nums">-{money(discountTotal)}</span>
        </div>
      )}
      <div className="flex justify-between text-[15px] text-mute">
        <span>{t.shipping}</span>
        <span className="tabular-nums">{shippingFee === 0 ? t.free : money(shippingFee)}</span>
      </div>
      <div className="flex items-baseline justify-between text-lg font-bold">
        <span>{t.total}</span>
        <span className="tabular-nums">{money(Math.max(0, cartSubtotal - discountTotal) + shippingFee)}</span>
      </div>
      <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-ink mt-3 w-full">
        {t.checkoutBtn}
      </Link>
    </div>
  );
}

function Wishlist() {
  const { lang, t, money, wishlist, getProductById, toggleWishlist, setWishlistOpen } = useStore();
  const items = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const close = () => setWishlistOpen(false);

  if (items.length === 0) {
    return <Empty title={t.emptyWishlist} text={t.emptyWishlistSub} onNavigate={close} />;
  }
  return (
    <ul className="divide-y divide-line">
      {items.map((product) => {
        const name = lang === 'ar' ? product.nameAr : product.name;
        return (
          <li key={product.id} className="flex gap-4 py-4 first:pt-0">
            <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-stone">
              {product.image && (
                <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div>
                <p className="text-[15px] font-semibold leading-snug">{name}</p>
                <p className="text-[15px] tabular-nums text-mute">{money(product.price)}</p>
              </div>
              <div className="flex justify-between text-sm">
                <Link
                  href={`/product/${product.slug}`}
                  onClick={close}
                  className="font-semibold underline underline-offset-4"
                >
                  {t.viewProduct}
                </Link>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={`${t.remove} ${name}`}
                  className="text-mute underline underline-offset-4 hover:text-ink"
                >
                  {t.remove}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function WhatsappForm() {
  const { t, setInfoModal } = useStore();
  const [message, setMessage] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        window.open(whatsappLink(message), '_blank', 'noopener');
        setInfoModal(null);
      }}
      className="flex flex-col gap-4"
    >
      <p>
        {t.infoWhatsappText}{' '}
        <strong dir="ltr" className="whitespace-nowrap tabular-nums">{formatWhatsappNumber()}</strong>.
      </p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.waMessage}
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.waPlaceholder}
          className="field py-3"
        />
      </label>
      <button type="submit" className="btn bg-success text-white hover:bg-on-success-container">
        {t.waOpen}
      </button>
    </form>
  );
}
