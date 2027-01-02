'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, Heart, MessageCircle, Star } from 'lucide-react';
import { ONE_SIZE, type Product, findVariant, isAvailable } from '@/lib/products';
import { SITE_URL, whatsappLink } from '@/lib/site';
import { fmt } from '@/lib/i18n';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';
import { QuantityStepper } from './CartLines';
import { Panel } from './Panel';

const SIZE_CHART = [
  ['S', 58, 68, 54],
  ['M', 61, 70, 56],
  ['L', 64, 72, 58],
  ['XL', 67, 74, 60],
] as const;

export function ProductDetailClient({ product }: { product: Product }) {
  const { lang, t, money, addToCart, setCartOpen, toggleWishlist, isInWishlist, products } = useStore();

  const firstAvailable = product.variants.find(isAvailable);
  const defaultAvailable = product.variants.find(
    (v) => v.size === product.defaultSize && isAvailable(v)
  );
  const initial = defaultAvailable ?? firstAvailable;

  const [image, setImage] = useState(0);
  const [color, setColor] = useState(initial?.color ?? product.colors[0]?.name ?? '');
  const [size, setSize] = useState(initial?.size ?? product.defaultSize);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const name = lang === 'ar' ? product.nameAr : product.name;
  const colorInfo = product.colors.find((c) => c.name === color);
  const colorLabel = lang === 'ar' ? colorInfo?.nameAr ?? color : color;
  const variant = findVariant(product, size, color);
  const available = isAvailable(variant);
  const stock = variant?.stock ?? null;
  const price = variant?.price ?? product.price;
  const wishlisted = isInWishlist(product.id);
  const hasLetterSizes = product.sizes.some((s) => ['S', 'M', 'L', 'XL'].includes(s));

  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.category !== product.category),
  ].slice(0, 4);

  // Keep the quantity within the stock of the newly selected variant.
  const select = (nextSize: string, nextColor: string) => {
    setSize(nextSize);
    setColor(nextColor);
    const nextStock = findVariant(product, nextSize, nextColor)?.stock;
    if (nextStock != null) setQuantity((q) => Math.max(1, Math.min(q, nextStock)));
  };

  const add = async () => {
    if (!variant) return;
    setBusy(true);
    const ok = await addToCart(
      {
        productId: product.id,
        variantId: variant.id,
        slug: product.slug,
        name: product.name,
        price,
        size,
        color,
      },
      quantity
    );
    setBusy(false);
    if (ok) setCartOpen(true);
  };

  const waUrl = whatsappLink(
    fmt(t.waOrder, {
      name,
      options: [size === ONE_SIZE ? '' : size, colorLabel].filter(Boolean).join(', ') || '-',
      n: quantity,
      total: money(price * quantity),
      url: `${SITE_URL}/product/${product.slug}`,
    })
  );

  const addLabel = busy ? t.adding : available ? t.addToCart : t.soldOut;

  return (
    <StoreShell>
      <div className="wrap pt-5 pb-28 lg:pb-24">
        <nav aria-label={t.breadcrumb} className="mb-5 flex flex-wrap gap-x-2 text-sm text-mute">
          <Link href="/" className="hover:text-ink hover:underline">{t.home}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-ink hover:underline">
            {lang === 'ar' ? product.categoryLabelAr : product.categoryLabel}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink">{name}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square overflow-hidden bg-stone">
              {product.gallery[image] && (
                <Image
                  src={product.gallery[image].src}
                  alt={name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              )}
              {product.badge && (
                <span
                  dir="auto"
                  className={`absolute start-4 top-4 rounded-full px-3 py-1 text-sm font-semibold ${
                    product.badge.variant === 'discount' ? 'bg-accent text-on-accent' : 'bg-white'
                  }`}
                >
                  {lang === 'ar' ? product.badge.textAr : product.badge.text}
                </span>
              )}
            </div>
            {product.gallery.length > 1 && (
              <div className="flex gap-3">
                {product.gallery.map((thumb, i) => (
                  <button
                    key={thumb.src}
                    type="button"
                    onClick={() => setImage(i)}
                    aria-label={fmt(t.viewImage, { n: i + 1 })}
                    aria-pressed={image === i}
                    className={`relative size-20 overflow-hidden bg-stone ${
                      image === i ? 'outline-2 outline-offset-2 outline-ink' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image src={thumb.src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-7 lg:sticky lg:top-28">
            <div>
              <h1 className="display text-3xl lg:text-[2.6rem]">{name}</h1>
              {product.reviewCount > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-[15px] text-mute tabular-nums">
                  <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
                  {product.rating.toFixed(1)} ({fmt(t.reviewsCount, { n: product.reviewCount })})
                </p>
              )}
              <p className="mt-4 flex flex-wrap items-baseline gap-x-3 tabular-nums">
                <span className="text-2xl font-bold">{money(price)}</span>
                {product.originalPrice && (
                  <s className="text-lg text-mute">{money(product.originalPrice)}</s>
                )}
              </p>
            </div>

            {product.colors.length > 0 && (
              <fieldset>
                <legend className="mb-3 text-[15px]">
                  <span className="font-semibold">{t.color}</span>{' '}
                  <span className="text-mute">{colorLabel}</span>
                </legend>
                <div className="flex gap-3">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-label={lang === 'ar' ? c.nameAr : c.name}
                      aria-pressed={color === c.name}
                      onClick={() => select(size, c.name)}
                      style={{ backgroundColor: c.hex }}
                      className={`size-11 rounded-full border border-ink/15 ${
                        color === c.name ? 'outline-2 outline-offset-3 outline-ink' : ''
                      }`}
                    />
                  ))}
                </div>
              </fieldset>
            )}

            {!(product.sizes.length === 1 && product.sizes[0] === ONE_SIZE) && (
              <fieldset>
                <legend className="float-start mb-3 text-[15px] font-semibold">
                  {product.sizes.length > 1 ? t.size : t.format}
                </legend>
                {product.category === 'streetwear' && hasLetterSizes && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="float-end text-[15px] underline underline-offset-4"
                  >
                    {t.sizeGuide}
                  </button>
                )}
                <div className="clear-both flex flex-wrap gap-2">
                  {product.sizes.map((s) => {
                    const ok = isAvailable(findVariant(product, s, color));
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={size === s}
                        onClick={() => select(s, color)}
                        className={`min-h-12 min-w-16 rounded-md border px-4 font-semibold ${
                          size === s ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'
                        } ${ok ? '' : 'line-through opacity-60'}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="flex flex-col gap-3">
              <p
                className={`text-[15px] font-medium ${available ? 'text-success' : 'text-light-error'}`}
                aria-live="polite"
              >
                {!available
                  ? t.soldOut
                  : stock !== null && stock <= 5
                  ? fmt(t.lowStock, { n: stock })
                  : t.inStock}
              </p>
              <div className="flex gap-3">
                <QuantityStepper
                  large
                  value={quantity}
                  max={stock}
                  onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
                  onIncrease={() => setQuantity((q) => q + 1)}
                />
                <button
                  type="button"
                  onClick={add}
                  disabled={!available || busy}
                  className="btn btn-ink flex-1 px-4"
                >
                  {addLabel}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? t.removeWish : t.addWish}
                  aria-pressed={wishlisted}
                  className="icon-btn size-12! border border-line"
                >
                  <Heart
                    className={`size-5 ${wishlisted ? 'fill-accent text-accent' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <a href={waUrl} target="_blank" rel="noreferrer" className="btn btn-line">
                <MessageCircle className="size-4" aria-hidden="true" />
                {t.orderWhatsapp}
              </a>
            </div>

            <div className="divide-y divide-line border-y border-line">
              {/* Catalog copy is written once, so each text keeps its own direction. */}
              {product.description && (
                <Detail title={t.description} open>
                  <p dir="auto" className="whitespace-pre-line">{product.description}</p>
                </Detail>
              )}
              {product.specs && (
                <Detail title={t.specs}>
                  <p dir="auto">{product.specs}</p>
                </Detail>
              )}
              <Detail title={t.deliveryReturns}>
                <p>{t.deliveryReturnsText}</p>
              </Detail>
              {product.reviewNote && (
                <Detail title={t.reviews}>
                  <p dir="auto">{product.reviewNote}</p>
                </Detail>
              )}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="pt-20 lg:pt-28">
            <h2 className="display mb-8 text-3xl">{t.related}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Always-reachable purchase bar on phones */}
      <div className="sticky bottom-0 z-30 flex items-center gap-4 border-t border-line bg-paper px-4 py-3 lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="font-bold tabular-nums">{money(price)}</p>
        </div>
        <button type="button" onClick={add} disabled={!available || busy} className="btn btn-ink px-5">
          {addLabel}
        </button>
      </div>

      <Panel open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} title={t.sizeGuide} side="center">
        <p className="mb-4 text-mute">{t.sizeGuideSub}</p>
        <table className="w-full text-start tabular-nums">
          <thead>
            <tr className="border-b border-ink text-sm">
              {[t.size, t.chest, t.length, t.shoulders].map((h) => (
                <th key={h} scope="col" className="py-2 text-start font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SIZE_CHART.map(([label, ...cells]) => (
              <tr key={label} className="border-b border-line">
                <th scope="row" className="py-3 text-start font-semibold">{label}</th>
                {cells.map((cell, i) => (
                  <td key={i} className="py-3">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </StoreShell>
  );
}

function Detail({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={open} className="group">
      <summary className="flex list-none items-center justify-between py-4 font-semibold">
        {title}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-5 leading-relaxed text-mute">{children}</div>
    </details>
  );
}
