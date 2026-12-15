'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { type Product, findVariantId, formatTnd } from '@/lib/products';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: Product;
  showWishlist?: boolean;
}

export function ProductCard({ product, showWishlist = true }: ProductCardProps) {
  const { lang, t, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isInWishlist(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.defaultSize;
    const color = product.colors[0]?.name ?? '';
    addToCart({
      productId: product.id,
      variantId: findVariantId(product, size, color),
      slug: product.slug,
      name: product.name,
      price: product.price,
      size,
      color,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const badgeClass =
    product.badge?.variant === 'discount'
      ? 'bg-accent text-on-accent'
      : product.badge?.variant === 'warning'
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-surface-container-lowest/95 text-light-on-surface border border-light-outline-variant';

  return (
    <article className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-4 transition-shadow duration-300 hover:shadow-md h-full">
      <div className="relative aspect-square rounded-xl bg-light-surface-container-low overflow-hidden">
        <Link href={`/product/${product.slug}`} className="relative block w-full h-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={lang === 'ar' ? product.nameAr : product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-label text-xs text-light-on-surface-variant">
              {lang === 'ar' ? product.nameAr : product.name}
            </span>
          )}
        </Link>

        {product.badge && (
          <span
            role="status"
            className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-md font-label text-[11px] font-semibold pointer-events-none ${badgeClass}`}
          >
            {lang === 'ar' ? product.badge.textAr : product.badge.text}
          </span>
        )}

        {showWishlist && (
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-accent text-on-accent'
                : 'bg-light-surface-container-lowest/90 text-light-on-surface hover:bg-light-surface-container-lowest'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <span className="font-body text-xs text-light-on-surface-variant">
          {lang === 'ar' ? product.categoryLabelAr : product.categoryLabel}
        </span>
        <Link
          href={`/product/${product.slug}`}
          className="font-title text-base font-semibold text-light-on-surface hover:underline line-clamp-1"
        >
          {lang === 'ar' ? product.nameAr : product.name}
        </Link>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-title text-base font-semibold text-light-on-surface tabular-nums">
          {formatTnd(product.price)}
        </span>
        {product.originalPrice && (
          <span className="font-body text-xs text-light-on-surface-variant line-through tabular-nums">
            {formatTnd(product.originalPrice)}
          </span>
        )}
      </div>

      <footer className="mt-auto">
        <button
          type="button"
          onClick={handleAdd}
          className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-4 py-2.5 rounded-xl font-label text-sm font-semibold transition-all duration-150 hover:bg-light-primary-container active:scale-[0.98] cursor-pointer whitespace-nowrap"
        >
          {justAdded ? (
            <Check className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          ) : (
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{justAdded ? t.added : t.addToCart}</span>
        </button>
      </footer>
    </article>
  );
}
