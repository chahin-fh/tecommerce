'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Loader2, Plus, X } from 'lucide-react';
import { type Product, findVariant, isAvailable, isSoldOut } from '@/lib/products';
import { fmt } from '@/lib/i18n';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: Product;
  sizes?: string;
}

export function ProductCard({
  product,
  sizes = '(max-width: 768px) 50vw, 25vw',
}: ProductCardProps) {
  const { lang, t, money, addToCart, setCartOpen, toggleWishlist, isInWishlist } = useStore();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  const name = lang === 'ar' ? product.nameAr : product.name;
  const wishlisted = isInWishlist(product.id);
  const soldOut = isSoldOut(product);
  // Quick add uses the first color that still has stock.
  const color =
    product.colors.find((c) => product.sizes.some((s) => isAvailable(findVariant(product, s, c.name))))
      ?.name ?? product.colors[0]?.name ?? '';

  const add = async (size: string) => {
    setBusy(true);
    const ok = await addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      size,
      color,
    });
    setBusy(false);
    setPicking(false);
    if (ok) setCartOpen(true);
  };

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true" className="block h-full">
          {product.image && (
            <Image
              src={product.image}
              alt=""
              fill
              sizes={sizes}
              className={`object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                soldOut ? 'opacity-50' : ''
              }`}
            />
          )}
        </Link>

        {(soldOut || product.badge) && (
          <span
            className={`pointer-events-none absolute start-3 top-3 rounded-full px-2.5 py-1 text-[13px] font-semibold ${
              !soldOut && product.badge?.variant === 'discount'
                ? 'bg-accent text-on-accent'
                : 'bg-white text-ink'
            }`}
            dir="auto"
          >
            {soldOut ? t.soldOut : lang === 'ar' ? product.badge!.textAr : product.badge!.text}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={`${wishlisted ? t.removeWish : t.addWish} : ${name}`}
          aria-pressed={wishlisted}
          className="absolute end-1.5 top-1.5 flex size-11 items-center justify-center rounded-full"
        >
          <Heart
            className={`size-5 ${wishlisted ? 'fill-accent text-accent' : 'fill-white/70 text-ink'}`}
            aria-hidden="true"
          />
        </button>

        {!soldOut && !picking && (
          <button
            type="button"
            disabled={busy}
            onClick={() => (product.sizes.length > 1 ? setPicking(true) : add(product.sizes[0]))}
            aria-label={fmt(t.quickAdd, { name })}
            className="absolute bottom-3 end-3 flex size-11 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-ink hover:text-white"
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-5" aria-hidden="true" />
            )}
          </button>
        )}

        {picking && (
          <div className="absolute inset-x-0 bottom-0 bg-white p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-medium">{t.chooseSize}</span>
              <button
                type="button"
                onClick={() => setPicking(false)}
                aria-label={t.close}
                className="-m-1 flex size-9 items-center justify-center"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  disabled={busy || !isAvailable(findVariant(product, size, color))}
                  onClick={() => add(size)}
                  className="min-h-10 min-w-10 flex-1 rounded-md border border-line px-1.5 text-sm font-semibold whitespace-nowrap hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:text-mute disabled:line-through"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <h3 className="text-[15px] font-semibold leading-snug sm:text-base">
          <Link href={`/product/${product.slug}`} className="hover:underline">
            {name}
          </Link>
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-2 text-[15px] tabular-nums">
          <span className={product.originalPrice ? 'font-semibold text-light-secondary' : 'font-medium'}>
            {money(product.price)}
          </span>
          {product.originalPrice && <s className="text-sm text-mute">{money(product.originalPrice)}</s>}
        </p>
        {product.colors.length > 1 && (
          <div className="mt-1 flex gap-1.5" aria-hidden="true">
            {product.colors.map((c) => (
              <span
                key={c.name}
                style={{ backgroundColor: c.hex }}
                className="size-3.5 rounded-full border border-ink/15"
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
