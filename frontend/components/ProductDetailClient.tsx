'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  Star,
  ShoppingBag,
  MessageCircle,
  Truck,
  Banknote,
  ChevronDown,
  Minus,
  Plus,
  Check,
  X,
  Heart,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type Product, findVariantId, formatTnd } from '@/lib/products';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { lang, t, addToCart, toggleWishlist, isInWishlist, showToast, products } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.defaultSize);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [waPhone, setWaPhone] = useState('');
  const [waSent, setWaSent] = useState(false);

  const selectedColor = product.colors[selectedColorIndex] ?? product.colors[0];
  const wishlisted = isInWishlist(product.id);
  const mainImage = product.gallery[activeImageIndex]?.src ?? product.image;

  // Same-category products first, then the rest as a fallback.
  const relatedProducts = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 4);

  const hasSizeGuide =
    product.category === 'streetwear' && product.sizes.some((s) => ['S', 'M', 'L', 'XL'].includes(s));

  const handleAddToCart = () => {
    addToCart(
      {
        productId: product.id,
        variantId: findVariantId(product, selectedSize, selectedColor.name),
        slug: product.slug,
        name: product.name,
        price: product.price,
        size: selectedSize,
        color: selectedColor.name,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWaSent(true);
    showToast('Commande WhatsApp transmise à notre équipe à Tunis');
  };

  return (
    <StoreShell>
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-16">
        {/* Breadcrumb */}
        <nav
          className="flex items-center gap-1.5 font-body text-xs text-light-on-surface-variant"
          aria-label="Fil d'Ariane"
        >
          <Link href="/" className="hover:text-light-on-surface">
            Accueil
          </Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-light-on-surface">
            {lang === 'ar' ? product.categoryLabelAr : product.categoryLabel}
          </Link>
          <span>/</span>
          <span className="text-light-on-surface">{lang === 'ar' ? product.nameAr : product.name}</span>
        </nav>

        {/* Product Detail Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Image Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-24">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="group relative aspect-square rounded-2xl bg-light-surface-container-low overflow-hidden border border-light-outline-variant cursor-zoom-in"
            >
              {mainImage && (
                <Image
                  src={mainImage}
                  alt={product.gallery[activeImageIndex]?.alt ?? product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className={`object-cover transition-transform duration-300 ${
                    zoomed ? 'scale-125 cursor-zoom-out' : 'group-hover:scale-105'
                  }`}
                />
              )}
              {product.badge && (
                <span className="absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-md bg-accent text-on-accent font-label text-xs font-semibold">
                  {lang === 'ar' ? product.badge.textAr : product.badge.text}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product.id);
                }}
                aria-label={wishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  wishlisted
                    ? 'bg-accent text-on-accent'
                    : 'bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-lowest'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {product.gallery.map((thumb, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setZoomed(false);
                  }}
                  className={`relative aspect-square rounded-xl overflow-hidden bg-light-surface-container-low cursor-pointer transition-all ${
                    activeImageIndex === idx
                      ? 'border-2 border-light-primary'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {thumb.src && (
                    <Image
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="(max-width: 1024px) 25vw, 15vw"
                      className="object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Product Info & Conversion Box */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-success-container text-on-success-container font-label text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    En stock — {product.stockCount} restants ({selectedSize})
                  </span>
                </span>
                <div className="flex items-center gap-1 text-accent">
                  <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span className="font-label text-xs font-semibold text-light-on-surface tabular-nums">
                    {product.rating.toFixed(1)} ({product.reviewCount} avis)
                  </span>
                </div>
              </div>

              <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                {lang === 'ar' ? product.nameAr : product.name}
              </h1>

              <div className="flex items-baseline gap-3">
                <span className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                  {formatTnd(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-body text-base text-light-on-surface-variant line-through tabular-nums">
                    {formatTnd(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Color Selector */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                Couleur : <strong>{lang === 'ar' ? selectedColor.nameAr : selectedColor.name}</strong>
              </span>
              <div className="flex items-center gap-2.5">
                {product.colors.map((col, idx) => (
                  <button
                    key={col.name}
                    type="button"
                    aria-label={col.name}
                    onClick={() => setSelectedColorIndex(idx)}
                    style={{ backgroundColor: col.hex }}
                    className={`w-9 h-9 rounded-full cursor-pointer transition-all ${
                      col.ringLight ? 'border border-light-outline-variant' : ''
                    } ${
                      selectedColorIndex === idx ? 'ring-2 ring-offset-2 ring-light-primary' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  {product.sizes.length > 1 ? 'Taille / Format' : 'Format'}
                </span>
                {hasSizeGuide && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="font-body text-xs text-light-on-surface-variant underline hover:text-light-on-surface cursor-pointer"
                  >
                    Guide des tailles
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 px-2 rounded-xl border font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      selectedSize === sz
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Primary CTAs */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-light-outline-variant rounded-xl bg-light-surface-container-lowest">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuer"
                    className="w-11 h-12 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer rounded-l-xl"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-label text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stockCount), q + 1))}
                    aria-label="Augmenter"
                    className="w-11 h-12 flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer rounded-r-xl"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 h-12 inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-6 rounded-xl font-label text-sm font-semibold hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  {justAdded ? (
                    <Check className="w-4 h-4 text-accent" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{justAdded ? 'Ajouté au panier !' : t.addToCart}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setWaSent(false);
                  setWhatsappOpen(true);
                }}
                className="w-full h-12 inline-flex items-center justify-center gap-2 bg-success text-on-success px-6 rounded-xl font-label text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Commander via WhatsApp</span>
              </button>
            </div>

            {/* Delivery Estimate Box */}
            <div className="bg-light-surface-container-low rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  Livraison estimée : 24–48h (Grand Tunis, Sousse, Sfax)
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Banknote className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-xs text-light-on-surface-variant">
                  Paiement à la livraison ou par carte Konnect / Flouci
                </span>
              </div>
            </div>

            {/* Accordion */}
            <div className="border-t border-light-outline-variant divide-y divide-light-outline-variant">
              <details open className="py-4 group">
                <summary className="font-title text-base font-semibold text-light-on-surface cursor-pointer flex items-center justify-between list-none">
                  <span>Description</span>
                  <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="font-body text-sm text-light-on-surface-variant pt-2.5 leading-relaxed">
                  {product.description}
                </p>
              </details>

              <details className="py-4 group">
                <summary className="font-title text-base font-semibold text-light-on-surface cursor-pointer flex items-center justify-between list-none">
                  <span>Spécifications &amp; Entretien</span>
                  <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="font-body text-sm text-light-on-surface-variant pt-2.5 leading-relaxed">
                  {product.specs}
                </p>
              </details>

              <details className="py-4 group">
                <summary className="font-title text-base font-semibold text-light-on-surface cursor-pointer flex items-center justify-between list-none">
                  <span>Avis clients ({product.reviewCount})</span>
                  <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="font-body text-sm text-light-on-surface-variant pt-2.5 leading-relaxed">
                  {product.reviewNote}
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* You May Also Like */}
        <section className="flex flex-col gap-6 pt-8 border-t border-light-outline-variant">
          <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
            Vous aimerez aussi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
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
                <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                  Guide des tailles tecommerce
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant">
                Coupe boxy urbaine (mesures à plat en cm). Prenez votre taille habituelle.
              </p>
              <table className="w-full text-left font-body text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="py-2 font-semibold">Taille</th>
                    <th className="py-2 font-semibold">Poitrine</th>
                    <th className="py-2 font-semibold">Longueur</th>
                    <th className="py-2 font-semibold">Épaules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-light-on-surface">
                  <tr>
                    <td className="py-2 font-semibold">S</td>
                    <td className="py-2">58 cm</td>
                    <td className="py-2">68 cm</td>
                    <td className="py-2">54 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">M</td>
                    <td className="py-2">61 cm</td>
                    <td className="py-2">70 cm</td>
                    <td className="py-2">56 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">L</td>
                    <td className="py-2">64 cm</td>
                    <td className="py-2">72 cm</td>
                    <td className="py-2">58 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">XL</td>
                    <td className="py-2">67 cm</td>
                    <td className="py-2">74 cm</td>
                    <td className="py-2">60 cm</td>
                  </tr>
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp Direct Order Modal */}
      <AnimatePresence>
        {whatsappOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWhatsappOpen(false)}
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
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-success" />
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                    Commande rapide WhatsApp
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setWhatsappOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-light-surface-container-low text-xs font-body flex flex-col gap-1">
                <p className="font-semibold text-light-on-surface">{product.name}</p>
                <p className="text-light-on-surface-variant">
                  {selectedSize} · {selectedColor.name} · Qté {quantity}
                </p>
                <p className="font-semibold text-light-on-surface tabular-nums pt-1">
                  Total : {formatTnd(product.price * quantity)} (Paiement à la livraison)
                </p>
              </div>

              {waSent ? (
                <div className="p-4 rounded-xl bg-success-container text-on-success-container text-sm flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    Demande envoyée ! Un conseiller tecommerce vous confirme la livraison sur WhatsApp (+216 {waPhone}).
                  </span>
                </div>
              ) : (
                <form onSubmit={handleWhatsAppSubmit} className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      Votre numéro WhatsApp (+216)
                    </span>
                    <input
                      type="tel"
                      required
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      placeholder="Ex: 52 123 456"
                      className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-sm focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-success text-on-success font-label text-sm font-semibold hover:opacity-90 cursor-pointer"
                  >
                    Envoyer ma commande sur WhatsApp
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </StoreShell>
  );
}
