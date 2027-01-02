'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { STORE_IMAGES } from '@/lib/assets';
import { DISPATCH_CUTOFF_HOUR } from '@/lib/site';
import { fmt } from '@/lib/i18n';
import { subscribeNewsletter } from '@/lib/medusa';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';

const WELCOME_CODE = 'TECOMMERCE10';

export function HomepageClient() {
  const { lang, t, products, categories } = useStore();

  const bestSellers = products
    .filter((p) => p.isBestSeller)
    .sort((a, b) => b.popularity - a.popularity);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);

  return (
    <StoreShell>
      <section className="grid bg-accent text-on-accent lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="order-2 flex flex-col justify-center gap-6 px-[clamp(1rem,3.5vw,3rem)] py-10 lg:order-none lg:py-16 min-[1440px]:ps-[calc((100vw-1440px)/2+3rem)]">
          <h1 className="display text-[clamp(2.25rem,4.6vw,4.5rem)]">{t.heroTitle}</h1>
          <p className="max-w-[46ch] text-lg leading-relaxed">{t.heroSubtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-ink">
              {t.heroPrimaryCta}
              <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
            </Link>
            <Link href="/shop?filter=new" className="btn btn-line">
              {t.heroSecondaryCta}
            </Link>
          </div>
        </div>
        <div className="relative aspect-[5/4] lg:aspect-auto">
          <Image
            src={STORE_IMAGES.heroEditorial}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover object-[52%_20%]"
          />
        </div>
      </section>

      <Perks />

      {products.length === 0 && <NoProducts />}

      {bestSellers.length > 0 && (
        <Carousel title={t.bestSellers} subtitle={t.bestSellersSub}>
          {bestSellers.map((product) => (
            <li
              key={product.id}
              className="w-[calc(50%-0.5rem)] shrink-0 snap-start md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]"
            >
              <ProductCard product={product} />
            </li>
          ))}
        </Carousel>
      )}

      <section className="wrap pt-20 lg:pt-28">
        <h2 className="display mb-8 text-3xl lg:text-4xl">{t.ourUniverses}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2 lg:gap-4">
          {categories.map((cat, i) => (
            <Link
              key={cat.key}
              href={`/shop?category=${cat.key}`}
              className={`group relative overflow-hidden bg-stone ${
                [
                  'col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto lg:min-h-[620px]',
                  'aspect-[4/5] lg:aspect-auto',
                  'aspect-[4/5] lg:aspect-auto',
                  'col-span-2 aspect-[2/1] lg:aspect-auto',
                ][i]
              }`}
            >
              <Image
                src={cat.image}
                alt=""
                fill
                placeholder="blur"
                sizes={i === 0 ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 50vw, 33vw'}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink/75 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white lg:p-6">
                <span className={`display block ${i === 0 ? 'text-3xl lg:text-5xl' : 'text-xl lg:text-2xl'}`}>
                  {lang === 'ar' ? cat.nameAr : cat.name}
                </span>
                <span className="mt-1 block text-sm lg:text-[15px]">
                  {lang === 'ar' ? cat.subtitleAr : cat.subtitle}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Deal />

      {newArrivals.length > 0 && (
        <section className="wrap pt-20 lg:pt-28">
          <SectionHead title={t.newArrivals} subtitle={t.newArrivalsSub}>
            <Link href="/shop?filter=new" className="shrink-0 font-semibold underline underline-offset-4">
              {t.seeAll}
            </Link>
          </SectionHead>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <Newsletter />
    </StoreShell>
  );
}

function SectionHead({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div>
        <h2 className="display text-3xl lg:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2 text-mute">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function Perks() {
  const { t, setInfoModal } = useStore();
  const items = [
    { title: t.perkShipping, text: t.perkShippingSub, onClick: () => setInfoModal('shipping') },
    { title: t.perkCod, text: t.perkCodSub },
    { title: t.perkReturns, text: t.perkReturnsSub, onClick: () => setInfoModal('returns') },
    { title: t.perkWhatsapp, text: t.perkWhatsappSub, onClick: () => setInfoModal('whatsapp') },
  ];
  return (
    <section className="border-b border-line">
      <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-6 py-7 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title}>
            {item.onClick ? (
              <button
                type="button"
                onClick={item.onClick}
                className="text-start font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink"
              >
                {item.title}
              </button>
            ) : (
              <p className="font-semibold">{item.title}</p>
            )}
            <p className="mt-0.5 text-[15px] text-mute">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** No products: either a new store, or the product API is unreachable. */
function NoProducts() {
  const { t, online, setInfoModal } = useStore();
  return (
    <section className="wrap pt-20">
      <div className="bg-stone p-8 lg:p-12">
        <h2 className="display text-2xl">{online ? t.emptyStoreTitle : t.catalogDownTitle}</h2>
        <p className="mt-2 mb-6 max-w-[55ch] text-mute">{online ? t.emptyStoreSub : t.catalogDownSub}</p>
        {online ? (
          <button type="button" onClick={() => setInfoModal('whatsapp')} className="btn btn-ink">
            {t.infoWhatsapp}
          </button>
        ) : (
          <button type="button" onClick={() => window.location.reload()} className="btn btn-ink">
            {t.retry}
          </button>
        )}
      </div>
    </section>
  );
}

function Carousel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { lang, t } = useStore();
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * (lang === 'ar' ? -1 : 1) * el.clientWidth, behavior: 'smooth' });
  };
  return (
    <section className="wrap pt-16 lg:pt-24">
      <SectionHead title={title} subtitle={subtitle}>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label={t.previous} className="icon-btn border border-line">
            <ChevronLeft className="flip-rtl size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={t.next} className="icon-btn border border-line">
            <ChevronRight className="flip-rtl size-5" aria-hidden="true" />
          </button>
        </div>
      </SectionHead>
      <ul ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto md:gap-6">
        {children}
      </ul>
    </section>
  );
}

/** Seconds until today's dispatch cutoff in Tunis (UTC+1 all year), or null after it. */
function secondsToCutoff(): number | null {
  const now = new Date();
  const seconds =
    ((now.getUTCHours() + 1) % 24) * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  const left = DISPATCH_CUTOFF_HOUR * 3600 - seconds;
  return left > 0 ? left : null;
}

function DispatchNotice() {
  const { t } = useStore();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(secondsToCutoff());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (left === null) return <p>{t.dispatchNext}</p>;
  const pad = (n: number) => String(n).padStart(2, '0');
  const time = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  const [before, after] = t.dispatchToday.split('{time}');
  return (
    <p>
      {before}
      <strong dir="ltr" className="tabular-nums">{time}</strong>
      {after}
    </p>
  );
}

/** The flash-sale product with the largest saving. */
function Deal() {
  const { lang, t, money, products } = useStore();
  const deal = products
    .filter((p) => p.isFlashSale && p.originalPrice)
    .sort((a, b) => b.originalPrice! - b.price - (a.originalPrice! - a.price))[0];
  if (!deal) return null;

  return (
    <section className="mt-20 grid bg-ink text-white lg:mt-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative aspect-[5/4] overflow-hidden lg:aspect-auto lg:min-h-[600px]">
        {deal.image && (
          <Image
            src={deal.image}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-col justify-center gap-6 px-[clamp(1rem,3.5vw,3rem)] py-12 lg:px-16">
        <h2 className="display text-3xl lg:text-5xl">{lang === 'ar' ? deal.nameAr : deal.name}</h2>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums">
          <span className="display text-4xl text-accent lg:text-6xl">{money(deal.price)}</span>
          <s className="text-xl text-white/70">{money(deal.originalPrice!)}</s>
        </div>
        <p className="font-semibold">
          {fmt(t.dealSave, { amount: money(deal.originalPrice! - deal.price) })}
        </p>
        <div className="text-white/85">
          <DispatchNotice />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={`/product/${deal.slug}`} className="btn bg-white text-ink hover:bg-accent focus-visible:outline-white">
            {t.viewProduct}
            <ArrowRight className="flip-rtl size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/shop?filter=flash"
            className="font-semibold underline underline-offset-4 focus-visible:outline-white"
          >
            {t.dealAll}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  const { t, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy');
    try {
      await subscribeNewsletter(email.trim());
      setState('done');
    } catch {
      setState('error');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_CODE);
      showToast(t.copied);
    } catch {
      // Clipboard blocked: the code stays visible and selectable.
    }
  };

  return (
    <section className="mt-20 bg-stone lg:mt-28">
      <div className="wrap grid items-center gap-8 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <h2 className="display text-3xl lg:text-4xl">{t.newsletterTitle}</h2>
          <p className="mt-3 max-w-[50ch] text-mute">{t.newsletterSub}</p>
        </div>
        <div aria-live="polite">
          {state === 'done' ? (
            <div>
              <p className="font-semibold">{t.subscribedTitle}</p>
              <div className="my-2 flex flex-wrap items-center gap-4">
                <span dir="ltr" className="display text-2xl select-all sm:text-3xl">{WELCOME_CODE}</span>
                <button type="button" onClick={copy} className="btn btn-line">{t.copyCode}</button>
              </div>
              <p className="text-mute">{t.subscribedSub}</p>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label={t.emailLabel}
                placeholder="vous@exemple.tn"
                className="field sm:flex-1"
              />
              <button type="submit" disabled={state === 'busy'} className="btn btn-ink">
                {t.subscribe}
              </button>
            </form>
          )}
          {state === 'error' && <p className="mt-3 text-light-error">{t.newsletterError}</p>}
        </div>
      </div>
    </section>
  );
}
