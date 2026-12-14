'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import {
  PRODUCTS,
  CATEGORIES,
  getCategoryCount,
  normalizeSearch,
  type CategoryKey,
} from '@/lib/products';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';
import { ProductCard } from './ProductCard';

type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'newest';

const COLOR_SWATCHES = [
  { key: 'noir', label: 'Noir', match: ['Noir', 'Charbon'], bg: 'bg-light-primary', border: '' },
  {
    key: 'ecru',
    label: 'Blanc cassé',
    match: ['Écru', 'Sable', 'Formule', 'Fini', 'Travertin'],
    bg: 'bg-light-surface',
    border: 'border border-light-outline-variant',
  },
  { key: 'orange', label: 'Orange', match: ['Terracotta', 'Ambre'], bg: 'bg-accent', border: '' },
  { key: 'gris', label: 'Gris', match: ['Gris'], bg: 'bg-light-outline', border: '' },
];

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL'];
const ITEMS_PER_PAGE = 6;

export function ShopClient() {
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get('category') as CategoryKey | null;
  const paramFilter = searchParams.get('filter');
  const paramQuery = searchParams.get('q') ?? '';
  const paramKey = `${paramCategory ?? ''}|${paramFilter ?? ''}|${paramQuery}`;

  return (
    <ShopContent
      key={paramKey}
      paramCategory={paramCategory}
      paramFilter={paramFilter}
      paramQuery={paramQuery}
    />
  );
}

function ShopContent({
  paramCategory,
  paramFilter,
  paramQuery,
}: {
  paramCategory: CategoryKey | null;
  paramFilter: string | null;
  paramQuery: string;
}) {
  const { lang } = useStore();
  const router = useRouter();

  const initialCategories: CategoryKey[] =
    paramCategory && CATEGORIES.some((c) => c.key === paramCategory)
      ? [paramCategory]
      : ['streetwear', 'cosmetiques', 'electronique', 'deco'];

  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>(initialCategories);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>(paramFilter === 'new' ? 'newest' : 'popular');
  const [page, setPage] = useState<number>(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const toggleCategory = (key: CategoryKey) => {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const resetFilters = () => {
    setSelectedCategories(['streetwear', 'cosmetiques', 'electronique', 'deco']);
    setMaxPrice(500);
    setSelectedSize(null);
    setSelectedColor(null);
    setSortMode('popular');
    setPage(1);
    // Also clear URL-driven filters (category, filter, search) so the button is
    // never a no-op on /shop?q=... or /shop?filter=...
    if (paramCategory || paramFilter || paramQuery.trim()) {
      router.replace('/shop');
    }
  };

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
        return false;
      }
      if (selectedCategories.length === 0) {
        return false;
      }
      if (p.price > maxPrice) return false;
      if (selectedSize && !p.sizes.includes(selectedSize)) return false;
      if (selectedColor) {
        const swatch = COLOR_SWATCHES.find((s) => s.key === selectedColor);
        if (swatch) {
          const matchesColor = p.colors.some((c) =>
            swatch.match.some((token) => c.name.toLowerCase().includes(token.toLowerCase()))
          );
          if (!matchesColor) return false;
        }
      }
      if (paramFilter === 'flash' && !p.isFlashSale) return false;
      if (paramFilter === 'best-sellers' && !p.isBestSeller) return false;
      if (paramFilter === 'new' && !p.isNew) return false;
      if (paramQuery.trim()) {
        const q = normalizeSearch(paramQuery.trim());
        const hit =
          normalizeSearch(p.name).includes(q) ||
          normalizeSearch(p.nameAr).includes(q) ||
          normalizeSearch(p.categoryLabel).includes(q) ||
          normalizeSearch(p.categoryLabelAr).includes(q) ||
          normalizeSearch(p.description).includes(q);
        if (!hit) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'newest') return Number(b.isNew) - Number(a.isNew) || b.popularity - a.popularity;
      return b.popularity - a.popularity;
    });

    return list;
  }, [selectedCategories, maxPrice, selectedSize, selectedColor, sortMode, paramFilter, paramQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const activeCategory = paramCategory
    ? CATEGORIES.find((c) => c.key === paramCategory)
    : undefined;

  const pageHeading = paramQuery.trim()
    ? `Résultats pour "${paramQuery.trim()}"`
    : activeCategory
    ? lang === 'ar'
      ? activeCategory.nameAr
      : activeCategory.name
    : paramFilter === 'flash'
    ? 'Ventes Flash tecommerce'
    : paramFilter === 'best-sellers'
    ? 'Meilleures ventes tecommerce'
    : paramFilter === 'new'
    ? 'Nouveautés tecommerce'
    : 'Toute la sélection tecommerce';

  return (
    <StoreShell>
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-6">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1.5">
            <nav
              className="flex items-center gap-1.5 font-body text-xs text-light-on-surface-variant"
              aria-label="Fil d'Ariane"
            >
              <Link href="/" className="hover:text-light-on-surface">
                Accueil
              </Link>
              <span>/</span>
              <span className="text-light-on-surface">
                {activeCategory ? (lang === 'ar' ? activeCategory.nameAr : activeCategory.name) : 'Catalogue complet'}
              </span>
            </nav>
            <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
              {pageHeading}
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
              {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''} disponible
              {filteredProducts.length > 1 ? 's' : ''} — Livraison 24–48h partout en Tunisie
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest font-label text-xs font-semibold cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filtres</span>
            </button>

            <label className="flex items-center gap-2">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">
                Trier par
              </span>
              <select
                value={sortMode}
                onChange={(e) => {
                  setSortMode(e.target.value as SortMode);
                  setPage(1);
                }}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value="popular">Populaires</option>
                <option value="price-asc">Prix croissant (TND)</option>
                <option value="price-desc">Prix décroissant (TND)</option>
                <option value="newest">Nouveautés</option>
              </select>
            </label>
          </div>
        </div>

        {/* Filters Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Filters */}
          <aside
            className={`${
              showMobileFilters ? 'flex' : 'hidden lg:flex'
            } lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex-col gap-6`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-lg font-semibold text-light-on-surface">Filtres</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="font-label text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-col gap-2.5">
              <h3 className="font-label text-xs font-semibold text-light-on-surface">Catégorie</h3>
              {CATEGORIES.map((cat) => (
                <label
                  key={cat.key}
                  className="flex items-center gap-2.5 font-body text-sm text-light-on-surface cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.key)}
                    onChange={() => toggleCategory(cat.key)}
                    className="rounded border-light-outline text-light-primary focus:ring-light-primary w-4 h-4"
                  />
                  <span>
                    {lang === 'ar' ? cat.nameAr : cat.name} ({getCategoryCount(cat.key)})
                  </span>
                </label>
              ))}
            </div>

            {/* Price Slider */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
              <div className="flex items-center justify-between">
                <h3 className="font-label text-xs font-semibold text-light-on-surface">Prix max</h3>
                <span className="font-label text-xs font-semibold text-light-on-surface tabular-nums">
                  {maxPrice} TND
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={500}
                step={5}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-light-primary cursor-pointer"
              />
              <div className="flex justify-between font-body text-xs text-light-on-surface-variant tabular-nums">
                <span>30 TND</span>
                <span>500 TND</span>
              </div>
            </div>

            {/* Size Filter */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
              <h3 className="font-label text-xs font-semibold text-light-on-surface">Taille</h3>
              <div className="grid grid-cols-4 gap-1.5">
                {SIZE_OPTIONS.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setSelectedSize((prev) => (prev === sz ? null : sz));
                        setPage(1);
                      }}
                      className={`py-1.5 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant hover:border-light-primary text-light-on-surface'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Swatches */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
              <h3 className="font-label text-xs font-semibold text-light-on-surface">Couleur</h3>
              <div className="flex items-center gap-2.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const active = selectedColor === swatch.key;
                  return (
                    <button
                      key={swatch.key}
                      type="button"
                      aria-label={swatch.label}
                      title={swatch.label}
                      onClick={() => {
                        setSelectedColor((prev) => (prev === swatch.key ? null : swatch.key));
                        setPage(1);
                      }}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-all ${swatch.bg} ${
                        swatch.border
                      } ${active ? 'ring-2 ring-offset-2 ring-light-primary' : ''}`}
                    />
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            {pagedProducts.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-12 text-center flex flex-col items-center gap-4">
                <p className="font-headline text-xl font-semibold text-light-on-surface">
                  {paramQuery.trim()
                    ? `Aucun résultat pour "${paramQuery.trim()}"`
                    : 'Aucun produit ne correspond à ces filtres'}
                </p>
                <p className="font-body text-sm text-light-on-surface-variant max-w-md">
                  {paramQuery.trim()
                    ? 'Vérifiez l’orthographe ou essayez un autre mot-clé, par exemple « hoodie » ou « sérum ».'
                    : 'Ajustez votre budget maximum ou réinitialisez les filtres pour afficher toute la collection tecommerce.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {pagedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} showWishlist={true} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Page précédente"
                  className="w-10 h-10 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container-low disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`w-10 h-10 rounded-xl font-label text-sm font-semibold transition-colors cursor-pointer ${
                      safePage === pageNum
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Page suivante"
                  className="w-10 h-10 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container-low disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
