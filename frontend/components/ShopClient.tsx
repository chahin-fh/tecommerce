'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { CATEGORY_KEYS, normalizeSearch, type CategoryKey, type Product } from '@/lib/products';
import { fmt } from '@/lib/i18n';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';
import { Panel } from './Panel';

type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'newest';

const PAGE_SIZE = 12;

const SORTERS: Record<SortMode, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.popularity - a.popularity,
  newest: (a, b) => Number(b.isNew) - Number(a.isNew) || b.popularity - a.popularity,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

const LETTER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const OTHER_SIZE = 1000;

/** Clothing sizes first, then shoe sizes, then everything else. */
function sizeRank(size: string): number {
  const letter = LETTER_SIZES.indexOf(size);
  if (letter >= 0) return letter;
  return /^\d{2}$/.test(size) ? Number(size) : OTHER_SIZE;
}

export function ShopClient() {
  const params = useSearchParams();
  const rawCategory = params.get('category') as CategoryKey | null;
  const category = rawCategory && CATEGORY_KEYS.includes(rawCategory) ? rawCategory : null;
  const filter = params.get('filter');
  const query = (params.get('q') ?? '').trim();

  // Remount on URL changes so size/color/price filters start fresh.
  return (
    <ShopContent
      key={`${category}|${filter}|${query}`}
      category={category}
      filter={filter}
      query={query}
    />
  );
}

function ShopContent({
  category,
  filter,
  query,
}: {
  category: CategoryKey | null;
  filter: string | null;
  query: string;
}) {
  const { lang, t, products, categories } = useStore();
  const router = useRouter();

  // Products selected by the URL. Filter choices are built from this list, so
  // customers never see a size or color that leads nowhere.
  const base = useMemo(() => {
    const q = normalizeSearch(query);
    return products.filter((p) => {
      if (category && p.category !== category) return false;
      if (filter === 'flash' && !p.isFlashSale) return false;
      if (filter === 'best-sellers' && !p.isBestSeller) return false;
      if (filter === 'new' && !p.isNew) return false;
      return (
        !q ||
        [p.name, p.nameAr, p.categoryLabel, p.categoryLabelAr, p.description].some((text) =>
          normalizeSearch(text).includes(q)
        )
      );
    });
  }, [products, category, filter, query]);

  const priceCeiling = Math.ceil(Math.max(0, ...base.map((p) => p.price)) / 10) * 10;
  const priceFloor = Math.floor(Math.min(priceCeiling, ...base.map((p) => p.price)) / 10) * 10;

  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [sort, setSort] = useState<SortMode>(filter === 'new' ? 'newest' : 'popular');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const visible = useMemo(
    () =>
      base
        .filter(
          (p) =>
            (maxPrice === null || p.price <= maxPrice) &&
            (!size || p.sizes.includes(size)) &&
            (!color || p.colors.some((c) => c.name === color))
        )
        .sort(SORTERS[sort]),
    [base, maxPrice, size, color, sort]
  );

  // Volumes and heights ("30 ml", "24 cm") only make sense inside one category.
  const sizes = Array.from(new Set(base.filter((p) => p.sizes.length > 1).flatMap((p) => p.sizes)))
    .filter((s) => category || sizeRank(s) < OTHER_SIZE)
    .sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b, 'fr', { numeric: true }));
  const colors = Array.from(new Map(base.flatMap((p) => p.colors).map((c) => [c.name, c])).values());
  const activeCount = [maxPrice, size, color].filter((v) => v !== null).length;

  const clear = () => {
    setMaxPrice(null);
    setSize(null);
    setColor(null);
  };

  const current = categories.find((c) => c.key === category);
  const title = query
    ? fmt(t.resultsFor, { q: query })
    : current
    ? lang === 'ar'
      ? current.nameAr
      : current.name
    : filter === 'flash'
    ? t.flashSale
    : filter === 'best-sellers'
    ? t.bestSellers
    : filter === 'new'
    ? t.newArrivals
    : t.allProducts;

  const count = (n: number) => (n === 1 ? t.article : fmt(t.articles, { n }));

  const tabs = [
    { href: '/shop', label: t.allProducts, active: !category && !filter && !query },
    ...categories.map((c) => ({
      href: `/shop?category=${c.key}`,
      label: lang === 'ar' ? c.nameAr : c.name,
      active: category === c.key,
    })),
    { href: '/shop?filter=new', label: t.newArrivals, active: filter === 'new' },
    { href: '/shop?filter=best-sellers', label: t.bestSellers, active: filter === 'best-sellers' },
    { href: '/shop?filter=flash', label: t.flashSale, active: filter === 'flash' },
  ];

  const filters = (
    <div className="flex flex-col gap-8">
      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-3 font-semibold">{t.size}</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(size === s ? null : s)}
                className={`min-h-11 min-w-11 rounded-md border px-3 text-[15px] font-medium ${
                  size === s ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {colors.length > 1 && (
        <fieldset>
          <legend className="mb-2 font-semibold">{t.color}</legend>
          <div className="flex flex-col">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                aria-pressed={color === c.name}
                onClick={() => setColor(color === c.name ? null : c.name)}
                className="flex min-h-10 items-center gap-3 text-start text-[15px]"
              >
                <span
                  style={{ backgroundColor: c.hex }}
                  className={`size-5 shrink-0 rounded-full border border-ink/15 ${
                    color === c.name ? 'outline-2 outline-offset-2 outline-ink' : ''
                  }`}
                />
                <span className={color === c.name ? 'font-semibold' : ''}>
                  {lang === 'ar' ? c.nameAr : c.name}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {priceCeiling > priceFloor && (
        <label className="flex flex-col gap-3">
          <span className="flex justify-between font-semibold">
            {t.maxPrice}
            <PriceLabel value={maxPrice ?? priceCeiling} />
          </span>
          <input
            type="range"
            min={priceFloor}
            max={priceCeiling}
            step={5}
            value={maxPrice ?? priceCeiling}
            onChange={(e) => {
              const value = Number(e.target.value);
              setMaxPrice(value >= priceCeiling ? null : value);
            }}
            className="h-6 w-full cursor-pointer accent-ink"
          />
        </label>
      )}
    </div>
  );

  return (
    <StoreShell>
      <div className="wrap pt-8 pb-24 lg:pt-12">
        <h1 className="display text-[clamp(2rem,4vw,3.5rem)]">{title}</h1>

        <nav
          aria-label={t.shop}
          className="no-scrollbar -mx-[clamp(1rem,3.5vw,3rem)] mt-6 flex gap-2 overflow-x-auto px-[clamp(1rem,3.5vw,3rem)] py-1"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={tab.active ? 'page' : undefined}
              className={`flex min-h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-medium ${
                tab.active ? 'bg-ink text-white' : 'bg-stone hover:bg-line'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="whitespace-nowrap text-[15px] text-mute tabular-nums" aria-live="polite">
            {count(visible.length)}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[15px] font-medium lg:hidden"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {t.filters}
              {activeCount > 0 && ` (${activeCount})`}
            </button>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                aria-label={t.sortBy}
                className="min-h-11 appearance-none rounded-full border border-line bg-white ps-4 pe-9 text-[15px] max-sm:w-32 font-medium"
              >
                <option value="popular">{t.sortPopular}</option>
                <option value="newest">{t.sortNew}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="grid items-start gap-10 pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="sticky top-28 hidden max-h-[calc(100dvh-8rem)] overflow-y-auto p-1 lg:block">
            <div className="mb-6 flex min-h-6 items-center justify-between">
              <h2 className="text-lg font-bold">{t.filters}</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clear} className="text-sm underline underline-offset-4">
                  {t.reset}
                </button>
              )}
            </div>
            {filters}
          </aside>

          {visible.length === 0 ? (
            <div className="bg-stone p-8 lg:p-12">
              <h2 className="display text-2xl">{t.noResults}</h2>
              <p className="mt-2 mb-6 max-w-[50ch] text-mute">{t.noResultsSub}</p>
              <button
                type="button"
                onClick={() => (activeCount > 0 ? clear() : router.push('/shop'))}
                className="btn btn-ink"
              >
                {activeCount > 0 ? t.reset : t.allProducts}
              </button>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
                {visible.slice(0, limit).map((product) => (
                  <ProductCard key={product.id} product={product} sizes="(max-width: 768px) 50vw, 30vw" />
                ))}
              </div>
              {visible.length > limit && (
                <div className="mt-12 flex justify-center">
                  <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className="btn btn-line">
                    {fmt(t.seeResults, { n: Math.min(PAGE_SIZE, visible.length - limit) })}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Panel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={t.filters}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={clear} disabled={activeCount === 0} className="btn btn-line px-3">
              {t.reset}
            </button>
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-ink px-3">
              {fmt(t.seeResults, { n: visible.length })}
            </button>
          </div>
        }
      >
        {filters}
      </Panel>
    </StoreShell>
  );
}

function PriceLabel({ value }: { value: number }) {
  const { money } = useStore();
  return <span className="tabular-nums">{money(value)}</span>;
}
