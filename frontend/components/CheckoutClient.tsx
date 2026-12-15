'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Lock,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
} from 'lucide-react';
import { TUNISIA_GOVERNORATES, formatTnd } from '@/lib/products';
import { useStore, type OrderRecord } from './StoreProvider';
import { GlobalDrawers } from './GlobalDrawers';

export function CheckoutClient() {
  const {
    cart,
    cartSubtotal,
    discountTotal,
    shippingFee,
    appliedPromo,
    applyPromoCode,
    getProductById,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    setAccountOpen,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState<string>('Tunis');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'konnect'>('cod');

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const discountAmount = discountTotal;
  const finalTotal = Math.max(0, cartSubtotal - discountAmount + (cart.length > 0 ? shippingFee : 0));

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoLoading(true);
    const result = await applyPromoCode(code);
    setPromoLoading(false);
    if (result.ok) {
      setPromoError(null);
      showToast(`Code promo ${code} appliqué`);
    } else {
      setPromoError(result.message ?? 'Code promo invalide.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Votre panier est vide');
      return;
    }
    setSubmitting(true);
    try {
      const created = await placeOrder({
        customerName: fullName.trim(),
        phone: phone.trim(),
        governorate,
        city: city.trim(),
        address: address.trim(),
        paymentMethod,
      });
      setConfirmedOrder(created);
      showToast(`Commande #${created.id} confirmée !`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Impossible de confirmer la commande.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Focused Task Flow Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Retour à la boutique</span>
            <span className="sm:hidden">Boutique</span>
          </Link>

          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-tight text-light-primary whitespace-nowrap"
          >
            tecommerce<span className="text-accent">.</span>
          </Link>

          <div className="flex items-center gap-1.5 font-label text-xs font-semibold text-success whitespace-nowrap">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Paiement sécurisé</span>
            <span className="sm:hidden">Sécurisé</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 lg:px-8 py-8">
        {confirmedOrder ? (
          <div className="max-w-xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-8 flex flex-col gap-6">
            <div className="p-4 rounded-xl bg-success-container text-on-success-container flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h1 className="font-title text-lg font-semibold">
                  Commande #{confirmedOrder.id} confirmée !
                </h1>
                <p className="font-body text-sm mt-1">
                  Vous allez recevoir un SMS de confirmation sur le +216 {confirmedOrder.phone} pour la livraison sous 24–48h.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-sm border-b border-light-outline-variant pb-4">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Destinataire</span>
                <span className="font-semibold text-light-on-surface">{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Livraison</span>
                <span className="font-semibold text-light-on-surface">
                  {confirmedOrder.address}, {confirmedOrder.city} ({confirmedOrder.governorate})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Mode de paiement</span>
                <span className="font-semibold text-light-on-surface">
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Paiement à la livraison (Espèces)'
                    : 'Konnect / Flouci / Carte'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-semibold text-light-on-surface">Total réglé / à régler</span>
                <span className="font-headline text-xl font-semibold text-light-on-surface tabular-nums">
                  {formatTnd(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/shop"
                className="flex-1 py-3 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold text-center hover:bg-light-primary-container"
              >
                Continuer mes achats
              </Link>
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="flex-1 py-3 rounded-xl border border-light-outline-variant font-label text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Suivre ma commande
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Column: Tunisia Guest Checkout Form */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                  Finaliser la commande
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant mt-1">
                  Commande express sans création de compte.
                </p>
              </div>

              {/* Contact & Delivery Details */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="font-title text-lg font-semibold text-light-on-surface">
                  1. Coordonnées &amp; Livraison (Tunisie)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Nom complet
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: Amine Ben Ali"
                      className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Téléphone (+216)
                    </span>
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ex: 52 123 456"
                      className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Gouvernorat
                    </span>
                    <select
                      required
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    >
                      {TUNISIA_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Ville / Délégation
                    </span>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ex: La Marsa, Menzah 6..."
                      className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs font-semibold text-light-on-surface">
                    Adresse complète
                  </span>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rue, numéro d'immeuble, repère..."
                    className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </section>

              {/* Payment Method */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="font-title text-lg font-semibold text-light-on-surface">
                  2. Mode de paiement
                </h2>

                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 text-light-primary focus:ring-light-primary"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-title text-base font-semibold text-light-on-surface">
                        Paiement à la livraison (Espèces)
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                        Recommandé
                      </span>
                    </div>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      Réglez directement le livreur à la réception de votre colis. Vérification possible avant paiement.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'konnect'
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="konnect"
                    checked={paymentMethod === 'konnect'}
                    onChange={() => setPaymentMethod('konnect')}
                    className="mt-1 text-light-primary focus:ring-light-primary"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-title text-base font-semibold text-light-on-surface">
                        Carte Bancaire / Konnect / Flouci
                      </span>
                      <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                        Visa · Mastercard · e-Dinar
                      </span>
                    </div>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      Paiement instantané sécurisé via passerelle tunisienne certifiée.
                    </p>
                  </div>
                </label>
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-5 lg:sticky lg:top-6">
              <h2 className="font-title text-lg font-semibold text-light-on-surface">
                Résumé de la commande
              </h2>

              {cart.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center gap-3 border-b border-light-outline-variant">
                  <ShoppingBag className="w-7 h-7 text-light-on-surface-variant" />
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Votre panier est actuellement vide.
                  </p>
                  <Link
                    href="/shop"
                    className="px-4 py-2 rounded-xl bg-light-primary text-light-on-primary font-label text-xs font-semibold"
                  >
                    Parcourir la boutique
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4 pb-4 border-b border-light-outline-variant">
                  {cart.map((item, idx) => {
                    const product = getProductById(item.productId);
                    return (
                      <div
                        key={`${item.productId}-${item.size}-${item.color}`}
                        className="flex items-center gap-3.5"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-light-surface-container-low shrink-0">
                          {product?.image && (
                            <Image
                              src={product.image}
                              alt={item.name}
                              width={64}
                              height={64}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-title text-sm font-semibold text-light-on-surface truncate">
                            {item.name}
                          </h3>
                          <p className="font-body text-xs text-light-on-surface-variant">
                            {item.size} · {item.color}
                          </p>
                          <div className="inline-flex items-center gap-1 mt-1.5 border border-light-outline-variant rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(idx, -1)}
                              aria-label="Diminuer"
                              className="w-6 h-6 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center font-label text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(idx, 1)}
                              aria-label="Augmenter"
                              className="w-6 h-6 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                            {formatTnd(item.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(idx)}
                            aria-label="Supprimer"
                            className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Promo Code */}
              <div className="flex flex-col gap-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Code promo (ex: TECOMMERCE10)"
                    className="flex-1 rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoLoading}
                    className="px-4 py-2.5 rounded-xl border border-light-outline-variant font-label text-xs font-semibold hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
                  >
                    Appliquer
                  </button>
                </div>
                {appliedPromo && discountTotal > 0 && (
                  <p className="font-body text-xs text-success">
                    Code appliqué : {appliedPromo} (-{formatTnd(discountTotal)})
                  </p>
                )}
                {promoError && <p className="font-body text-xs text-light-error">{promoError}</p>}
              </div>

              {/* Totals */}
              <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                <div className="flex items-center justify-between font-body text-sm text-light-on-surface-variant">
                  <span>Sous-total</span>
                  <span className="tabular-nums">{formatTnd(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between font-body text-sm text-success">
                    <span>Réduction ({appliedPromo})</span>
                    <span className="tabular-nums">-{formatTnd(discountAmount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between font-body text-sm">
                  <span className="text-light-on-surface-variant">Livraison (24–48h)</span>
                  <span className="font-label text-xs font-semibold text-success tabular-nums">
                    {cart.length === 0
                      ? formatTnd(0)
                      : shippingFee === 0
                      ? 'Gratuite'
                      : formatTnd(shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                  <span className="font-title text-lg font-semibold text-light-on-surface">
                    Total à payer
                  </span>
                  <span className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                    {formatTnd(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="w-full py-3.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container active:scale-[0.98] transition-all disabled:opacity-40 cursor-pointer"
              >
                {submitting ? 'Traitement...' : `Confirmer la commande (${formatTnd(finalTotal)})`}
              </button>

              <p className="font-body text-xs text-light-on-surface-variant text-center">
                Retour gratuit sous 7 jours · Support WhatsApp disponible 7j/7
              </p>
            </aside>
          </form>
        )}
      </main>

      <GlobalDrawers />
    </div>
  );
}
