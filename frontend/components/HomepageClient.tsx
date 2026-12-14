'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Zap,
  Banknote,
  ShieldCheck,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Timer,
  Star,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  CUSTOMER_REVIEWS,
  getCategoryCountLabel,
} from '@/lib/products';
import { STORE_IMAGES } from '@/lib/assets';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';

export function HomepageClient() {
  const { lang, t, setInfoModal, showToast } = useStore();

  // Best-seller carousel paging (4 items per view)
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller);
  const [bsPage, setBsPage] = useState(0);
  const totalBsPages = Math.max(1, Math.ceil(bestSellers.length / 4));
  const visibleBestSellers = bestSellers.slice(bsPage * 4, bsPage * 4 + 4);

  // Pad if second page has fewer than 4 items
  const paddedBestSellers =
    visibleBestSellers.length < 4 && bestSellers.length >= 4
      ? bestSellers.slice(bestSellers.length - 4)
      : visibleBestSellers;

  const newArrivals = PRODUCTS.filter((p) => p.isNew).slice(0, 4);

  // Live Flash Sale Countdown (starts at 04:38:12 matching Stitch design)
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 38 * 60 + 12);
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 38 * 60 + 12));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const cdHours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const cdMins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const cdSecs = String(secondsLeft % 60).padStart(2, '0');

  // Newsletter state
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    showToast('Bienvenue chez tecommerce ! Utilisez le code TECOMMERCE10 (-10%)');
  };

  return (
    <StoreShell>
      <div className="flex flex-col gap-16 pb-16">
        {/* Hero Banner */}
        <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 pt-6">
          <div className="relative rounded-3xl overflow-hidden bg-light-primary text-light-on-primary grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[520px]">
            <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-center gap-6 z-10">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-md bg-accent text-on-accent font-label text-xs font-semibold">
                {t.heroTag}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-light-on-primary text-balance">
                {t.heroTitle}
              </h1>
              <p className="font-body text-base text-light-on-primary-container max-w-prose leading-relaxed">
                {t.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="#best-sellers"
                  className="inline-flex items-center justify-center gap-2 bg-accent text-on-accent px-6 py-3.5 rounded-xl font-label text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest/10 text-light-on-primary border border-light-on-primary/20 px-6 py-3.5 rounded-xl font-label text-sm font-semibold hover:bg-light-surface-container-lowest/20 transition-colors whitespace-nowrap"
                >
                  <span>{t.heroSecondaryCta}</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 h-full min-h-[340px] lg:min-h-[520px] relative">
              <Image
                src={STORE_IMAGES.heroEditorial}
                alt="Collection tecommerce Streetwear et Audio à Tunis"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Trust Badges Strip */}
        <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setInfoModal('shipping')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center gap-4 hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-light-surface-container-low flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-light-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-title text-base font-semibold text-light-on-surface">
                  Livraison 24–48h
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">Partout en Tunisie</p>
              </div>
            </button>

            <Link
              href="/checkout"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center gap-4 hover:border-light-primary transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-light-surface-container-low flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5 text-light-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-title text-base font-semibold text-light-on-surface">
                  Paiement à la livraison
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Espèces ou carte à la porte
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setInfoModal('returns')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center gap-4 hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-light-surface-container-low flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-title text-base font-semibold text-light-on-surface">
                  Retour sous 7 jours
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Échange simple &amp; gratuit
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setInfoModal('whatsapp')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center gap-4 hover:border-light-primary transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-success-container flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5 text-on-success-container" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-title text-base font-semibold text-light-on-surface">
                  Support WhatsApp
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">Réponse rapide 7j/7</p>
              </div>
            </button>
          </div>
        </section>

        {/* Featured Categories Grid */}
        <section id="categories" className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                {t.ourUniverses}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant mt-1">
                {t.ourUniversesSub}
              </p>
            </div>
            <Link
              href="/shop"
              className="font-label text-sm font-semibold text-light-on-surface hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{t.seeAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.key}
                href={`/shop?category=${cat.key}`}
                className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-4 transition-shadow duration-300 hover:shadow-md h-full"
              >
                <div className="relative aspect-[4/3] rounded-xl bg-light-surface-container-low overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={lang === 'ar' ? cat.nameAr : cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-title text-lg font-semibold text-light-on-surface">
                      {lang === 'ar' ? cat.nameAr : cat.name}
                    </h3>
                    <p className="font-body text-xs text-light-on-surface-variant">
                      {getCategoryCountLabel(cat.key, lang)}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-light-on-surface" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Best Sellers */}
        <section id="best-sellers" className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                {t.bestSellers}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant mt-1">
                {t.bestSellersSub}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setBsPage((p) => (p - 1 + totalBsPages) % totalBsPages)}
                aria-label="Précédent"
                className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setBsPage((p) => (p + 1) % totalBsPages)}
                aria-label="Suivant"
                className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {paddedBestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Flash Sale Promo Banner */}
        <section id="flash-sale" className="max-w-[1280px] w-full mx-auto px-4 lg:px-8">
          <div className="rounded-3xl overflow-hidden bg-light-primary text-light-on-primary grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-center gap-5">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-md bg-accent text-on-accent font-label text-xs font-semibold">
                <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.flashTag}</span>
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-primary text-balance">
                {t.flashTitle}
              </h2>
              <p className="font-body text-sm text-light-on-primary-container max-w-prose leading-relaxed">
                {t.flashSub}
              </p>

              <div className="flex items-center gap-3 py-1" aria-label="Compte à rebours">
                <div className="bg-light-primary-container border border-light-on-primary/15 rounded-xl px-4 py-2 text-center min-w-[74px]">
                  <div className="font-headline text-2xl font-semibold tabular-nums">{cdHours}</div>
                  <div className="font-label text-[11px] font-semibold text-light-on-primary-container">
                    Heures
                  </div>
                </div>
                <div className="bg-light-primary-container border border-light-on-primary/15 rounded-xl px-4 py-2 text-center min-w-[74px]">
                  <div className="font-headline text-2xl font-semibold tabular-nums">{cdMins}</div>
                  <div className="font-label text-[11px] font-semibold text-light-on-primary-container">
                    Min
                  </div>
                </div>
                <div className="bg-light-primary-container border border-light-on-primary/15 rounded-xl px-4 py-2 text-center min-w-[74px]">
                  <div className="font-headline text-2xl font-semibold tabular-nums">{cdSecs}</div>
                  <div className="font-label text-[11px] font-semibold text-light-on-primary-container">
                    Sec
                  </div>
                </div>
              </div>

              <div>
                <Link
                  href="/shop?filter=flash"
                  className="inline-flex items-center gap-2 bg-accent text-on-accent px-6 py-3 rounded-xl font-label text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <span>{t.flashCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 min-h-[280px] lg:min-h-[380px] relative">
              <Image
                src={STORE_IMAGES.prodHeadphones}
                alt="Vente Flash tecommerce"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* New Arrivals */}
        <section id="new-arrivals" className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
                {t.newArrivals}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant mt-1">
                {t.newArrivalsSub}
              </p>
            </div>
            <Link
              href="/shop?filter=new"
              className="font-label text-sm font-semibold text-light-on-surface hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{t.seeAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} showWishlist={false} />
            ))}
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
              {t.trustTitle}
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">{t.trustSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4 h-full"
              >
                <div className="flex items-center gap-1 text-accent">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="font-body text-sm text-light-on-surface leading-relaxed">
                  &quot;{review.quote}&quot;
                </p>
                <div className="mt-auto flex items-center justify-between pt-3 border-t border-light-outline-variant">
                  <span className="font-title text-sm font-semibold text-light-on-surface">
                    {review.author}
                  </span>
                  <span className="font-body text-xs text-success">{review.location}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Newsletter & Instagram */}
        <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 bg-light-surface-container-low rounded-3xl p-8 flex flex-col gap-4">
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              {t.newsletterTitle}
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">{t.newsletterSub}</p>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.tn"
                className="flex-1 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="bg-light-primary text-light-on-primary px-6 py-3 rounded-xl font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                {subscribed ? t.subscribed : t.subscribe}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-title text-base font-semibold text-light-on-surface">
                @tecommerce.tn
              </span>
              <button
                type="button"
                onClick={() => setInfoModal('instagram')}
                className="font-label text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Suivre sur Instagram
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.key}
                  href={`/shop?category=${cat.key}`}
                  className="group relative aspect-square w-full overflow-hidden rounded-xl bg-light-surface-container-low"
                >
                  <Image
                    src={cat.image}
                    alt={`tecommerce Instagram ${cat.name}`}
                    fill
                    sizes="(max-width: 1024px) 25vw, 15vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
