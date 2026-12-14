'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Heart,
  Package,
  Truck,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  Search,
} from 'lucide-react';
import {
  PRODUCTS,
  formatTnd,
  getProductById,
  FREE_SHIPPING_THRESHOLD,
} from '@/lib/products';
import { useStore } from './StoreProvider';

export function GlobalDrawers() {
  const {
    lang,
    t,
    cart,
    cartSubtotal,
    shippingFee,
    updateCartQuantity,
    removeFromCart,
    wishlist,
    toggleWishlist,
    addToCart,
    orders,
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
  } = useStore();

  const [trackCode, setTrackCode] = useState('');
  const [waMessage, setWaMessage] = useState('');
  const [waSent, setWaSent] = useState(false);

  const wishlistProducts = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const searchedOrder = trackCode.trim()
    ? orders.find((o) => o.id.toLowerCase() === trackCode.trim().toLowerCase().replace('#', ''))
    : null;

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <>
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-light-primary text-light-on-primary px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 font-label text-xs font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-in Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-light-primary/40 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest h-full flex flex-col shadow-xl"
            >
              <div className="p-6 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
                  {t.yourCart}
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Fermer le panier"
                  className="w-9 h-9 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cart.length > 0 && (
                <div className="px-6 py-3 bg-light-surface-container-low border-b border-light-outline-variant text-xs font-body text-light-on-surface-variant">
                  {remainingForFree === 0 ? (
                    <span className="text-success font-semibold">
                      Livraison gratuite débloquée (≥ 150 TND)
                    </span>
                  ) : (
                    <span>
                      Plus que <strong className="text-light-on-surface">{formatTnd(remainingForFree)}</strong> pour la livraison gratuite
                    </span>
                  )}
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                {cart.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-12">
                    <div className="w-14 h-14 rounded-2xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-title text-base font-semibold text-light-on-surface">
                        {t.emptyCart}
                      </p>
                      <p className="font-body text-sm text-light-on-surface-variant mt-1">
                        Découvrez nos pièces streetwear, soins et déco.
                      </p>
                    </div>
                    <Link
                      href="/shop"
                      onClick={() => setCartOpen(false)}
                      className="px-5 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container"
                    >
                      Explorer le catalogue
                    </Link>
                  </div>
                ) : (
                  cart.map((item, idx) => {
                    const product = getProductById(item.productId);
                    return (
                      <div
                        key={`${item.productId}-${item.size}-${item.color}`}
                        className="flex items-center gap-4 pb-4 border-b border-light-outline-variant"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="w-16 h-16 rounded-xl overflow-hidden bg-light-surface-container-low shrink-0"
                        >
                          {product && (
                            <Image
                              src={product.image}
                              alt={item.name}
                              width={64}
                              height={64}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="font-title text-sm font-semibold text-light-on-surface hover:underline truncate block"
                          >
                            {item.name}
                          </Link>
                          <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                            {item.size} · {item.color}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                              {formatTnd(item.price * item.quantity)}
                            </span>
                            <div className="inline-flex items-center gap-1 border border-light-outline-variant rounded-lg bg-light-surface-container-lowest">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(idx, -1)}
                                aria-label="Diminuer la quantité"
                                className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center font-label text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(idx, 1)}
                                aria-label="Augmenter la quantité"
                                className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(idx)}
                          aria-label="Retirer du panier"
                          className="p-1.5 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-sm text-light-on-surface-variant">{t.shipping}</span>
                    <span className="font-label text-xs font-semibold text-success">
                      {shippingFee === 0 ? t.freeShipping : formatTnd(shippingFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-title text-lg font-semibold text-light-on-surface">
                      {t.total}
                    </span>
                    <span className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                      {formatTnd(cartSubtotal + shippingFee)}
                    </span>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary py-3.5 rounded-xl font-label text-sm font-semibold hover:bg-light-primary-container transition-colors"
                  >
                    {t.checkoutBtn}
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-in Wishlist Drawer */}
      <AnimatePresence>
        {isWishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-light-primary/40 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest h-full flex flex-col shadow-xl"
            >
              <div className="p-6 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
                  Mes favoris ({wishlistProducts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setWishlistOpen(false)}
                  aria-label="Fermer les favoris"
                  className="w-9 h-9 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                {wishlistProducts.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
                    <Heart className="w-8 h-8 text-light-on-surface-variant" />
                    <p className="font-title text-base font-semibold text-light-on-surface">
                      Aucun article en favori
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Cliquez sur le cœur d&apos;un produit pour le sauvegarder ici.
                    </p>
                  </div>
                ) : (
                  wishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 pb-4 border-b border-light-outline-variant"
                    >
                      <Link
                        href={`/product/${product.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-light-surface-container-low shrink-0"
                      >
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={() => setWishlistOpen(false)}
                          className="font-title text-sm font-semibold text-light-on-surface hover:underline truncate block"
                        >
                          {lang === 'ar' ? product.nameAr : product.name}
                        </Link>
                        <p className="font-label text-sm font-semibold text-light-on-surface tabular-nums mt-1">
                          {formatTnd(product.price)}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                productId: product.id,
                                slug: product.slug,
                                name: product.name,
                                price: product.price,
                                size: product.defaultSize,
                                color: product.colors[0].name,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-xs font-semibold hover:bg-light-primary-container cursor-pointer"
                          >
                            Ajouter au panier
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            className="font-body text-xs text-light-on-surface-variant hover:text-light-error cursor-pointer"
                          >
                            Retirer
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Account & Order Tracking Drawer */}
      <AnimatePresence>
        {isAccountOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAccountOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-light-primary/40 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest h-full flex flex-col shadow-xl"
            >
              <div className="p-6 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
                  Mon compte &amp; Suivi
                </h2>
                <button
                  type="button"
                  onClick={() => setAccountOpen(false)}
                  aria-label="Fermer"
                  className="w-9 h-9 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                <div className="bg-light-surface-container-low rounded-xl p-4 flex flex-col gap-3">
                  <label className="font-label text-xs font-semibold text-light-on-surface">
                    Suivre une commande (ex: KZ-8410)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
                      <input
                        type="text"
                        value={trackCode}
                        onChange={(e) => setTrackCode(e.target.value)}
                        placeholder="Numéro de commande..."
                        className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant pl-9 pr-3 py-2 text-sm focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  {trackCode.trim() && (
                    <div className="pt-2 border-t border-light-outline-variant text-sm">
                      {searchedOrder ? (
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-light-on-surface">
                              Commande #{searchedOrder.id}
                            </p>
                            <p className="text-xs text-light-on-surface-variant">
                              {searchedOrder.city}, {searchedOrder.governorate}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-md bg-success-container text-on-success-container font-label text-xs font-semibold">
                            {searchedOrder.status}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-light-on-surface-variant">
                          Aucune commande trouvée pour &quot;{trackCode}&quot;. Essayez KZ-8410.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="font-title text-base font-semibold text-light-on-surface">
                    Commandes récentes ({orders.length})
                  </h3>
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-light-outline-variant rounded-xl p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-title text-sm font-semibold text-light-on-surface flex items-center gap-1.5">
                          <Package className="w-4 h-4 text-accent" />#{order.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                          {order.status}
                        </span>
                      </div>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        {order.createdAt} · {order.city}, {order.governorate}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                        <span className="font-body text-xs text-light-on-surface-variant">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} article(s)
                        </span>
                        <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                          {formatTnd(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info & WhatsApp Support Modal */}
      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setInfoModal(null);
              setWaSent(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/45 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6 shadow-xl flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {infoModal === 'shipping' && <Truck className="w-5 h-5 text-accent" />}
                  {infoModal === 'returns' && <ShieldCheck className="w-5 h-5 text-accent" />}
                  {infoModal === 'whatsapp' && <MessageCircle className="w-5 h-5 text-success" />}
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                    {infoModal === 'shipping' && 'Livraison Express 24–48h'}
                    {infoModal === 'returns' && 'Échanges & Retours sous 7 jours'}
                    {infoModal === 'whatsapp' && 'Support WhatsApp (+216)'}
                    {infoModal === 'instagram' && '@tecommerce.tn'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInfoModal(null);
                    setWaSent(false);
                  }}
                  className="w-8 h-8 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {infoModal === 'shipping' && (
                <div className="flex flex-col gap-3 font-body text-sm text-light-on-surface-variant leading-relaxed">
                  <p>
                    Toutes les commandes passées avant 15h sont expédiées le jour même depuis notre entrepôt aux Berges du Lac 2, Tunis.
                  </p>
                  <ul className="list-disc pl-5 flex flex-col gap-1.5 text-light-on-surface">
                    <li>Grand Tunis : 24h ouvrées</li>
                    <li>Sousse, Sfax, Nabeul, Monastir, Bizerte : 24–48h</li>
                    <li>Autres gouvernorats : 48h ouvrées</li>
                    <li>Frais : Gratuits dès 150 TND (sinon 7,00 TND)</li>
                  </ul>
                </div>
              )}

              {infoModal === 'returns' && (
                <div className="flex flex-col gap-3 font-body text-sm text-light-on-surface-variant leading-relaxed">
                  <p>
                    La taille ne convient pas ? Vous disposez de 7 jours après réception pour demander un échange gratuit ou un avoir.
                  </p>
                  <p>
                    Les articles doivent être non portés, avec étiquettes d&apos;origine et emballage intact. Le livreur récupère le colis directement à votre adresse.
                  </p>
                </div>
              )}

              {infoModal === 'whatsapp' && (
                <div className="flex flex-col gap-4">
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Notre équipe conseillers à Tunis répond 7j/7 de 9h à 21h au{' '}
                    <strong className="text-light-on-surface tabular-nums">+216 55 480 200</strong>.
                  </p>
                  {waSent ? (
                    <div className="p-4 rounded-xl bg-success-container text-on-success-container text-sm flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>Message transmis au service WhatsApp tecommerce. Réponse sous quelques minutes.</span>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setWaSent(true);
                        showToast('Message WhatsApp envoyé');
                      }}
                      className="flex flex-col gap-3"
                    >
                      <textarea
                        required
                        rows={3}
                        value={waMessage}
                        onChange={(e) => setWaMessage(e.target.value)}
                        placeholder="Bonjour tecommerce, j'ai une question concernant..."
                        className="w-full rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-success text-on-success font-label text-sm font-semibold hover:opacity-90 cursor-pointer"
                      >
                        Envoyer sur WhatsApp
                      </button>
                    </form>
                  )}
                </div>
              )}

              {infoModal === 'instagram' && (
                <div className="flex flex-col gap-4">
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Retrouvez nos lookbooks, unboxing et drops hebdomadaires sur{' '}
                    <strong className="text-light-on-surface">@tecommerce.tn</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {PRODUCTS.slice(0, 4).map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        onClick={() => setInfoModal(null)}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-light-surface-container-low"
                      >
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="(max-width: 640px) 45vw, 200px"
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
