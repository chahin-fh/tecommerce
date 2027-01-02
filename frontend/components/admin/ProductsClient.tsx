'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Search,
  Pencil,
  X,
  Package,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { localImage } from '@/lib/medusa';
import { formatTnd } from '@/lib/products';
import type { AdminProduct } from '@/lib/admin/medusa-admin';
import {
  getLowestTndPrice, getTotalStock,
  productStatusLabel,
} from '@/lib/admin/labels';

type StatusFilter = 'all' | 'published' | 'draft';

function stockBadgeClass(stock: number | null): string {
  if (stock === null) return 'bg-light-surface-container-high text-light-on-surface-variant';
  if (stock <= 0) return 'bg-light-error-container text-light-on-error-container';
  if (stock <= 5) return 'bg-light-secondary-container text-light-on-secondary-container';
  return 'bg-light-surface-container-high text-light-on-surface';
}

export function ProductsClient({ initialProducts }: { initialProducts: AdminProduct[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const counts = useMemo(
    () => ({
      all: products.length,
      published: products.filter((p) => p.status === 'published').length,
      draft: products.filter((p) => p.status !== 'published').length,
    }),
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((product) => {
        const matchesQuery =
          !q ||
          product.title.toLowerCase().includes(q) ||
          product.handle.toLowerCase().includes(q);
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'published'
            ? product.status === 'published'
            : product.status !== 'published');
        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  }, [products, query, statusFilter]);

  const handleSaved = (updated: AdminProduct) => {
    setProducts((prev) =>
      prev.map((product) => (product.id === updated.id ? updated : product))
    );
    setEditing(null);
    setToast('Produit enregistré.');
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: `Tous (${counts.all})` },
    { key: 'published', label: `Publiés (${counts.published})` },
    { key: 'draft', label: `Brouillons (${counts.draft})` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
          Produits
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant">
          Modifiez le prix, le stock et la visibilité de vos articles.
        </p>
      </header>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un produit..."
            aria-label="Rechercher un produit"
            className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filtrer par statut">
          {filters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setStatusFilter(filter.key)}
              aria-pressed={statusFilter === filter.key}
              className={`px-3.5 py-2 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === filter.key
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-title text-base font-semibold text-light-on-surface">
              Aucun produit trouvé
            </p>
            <p className="font-body text-sm text-light-on-surface-variant">
              Modifiez la recherche ou changez de filtre.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low/60">
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Produit
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Statut
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Prix
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Stock
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((product) => {
                  const price = getLowestTndPrice(product);
                  const stock = getTotalStock(product);
                  const isPublished = product.status === 'published';
                  return (
                    <tr key={product.id} className="hover:bg-light-surface-container-low/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0">
                            {product.thumbnail ? (
                              <Image
                                src={localImage(product.thumbnail)}
                                alt={product.title}
                                width={44}
                                height={44}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant">
                                <Package className="w-4 h-4" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-title text-sm font-semibold text-light-on-surface line-clamp-1">
                              {product.title}
                            </p>
                            <p className="font-body text-xs text-light-on-surface-variant line-clamp-1">
                              {product.handle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${
                            isPublished
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-container-high text-light-on-surface-variant'
                          }`}
                        >
                          {productStatusLabel(product.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-label text-sm font-semibold text-light-on-surface tabular-nums whitespace-nowrap">
                        {price !== null ? formatTnd(price) : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold tabular-nums whitespace-nowrap ${stockBadgeClass(
                            stock
                          )}`}
                        >
                          {stock === null ? 'Non suivi' : `${stock} en stock`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setEditing(product)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest font-label text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          Modifier
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <ProductEditModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-light-primary text-light-on-primary px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 font-label text-xs font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  );
}

function ProductEditModal({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct;
  onClose: () => void;
  onSaved: (product: AdminProduct) => void;
}) {
  const metadata = product.metadata ?? {};
  const [status, setStatus] = useState<'published' | 'draft'>(
    product.status === 'published' ? 'published' : 'draft'
  );
  const [price, setPrice] = useState(
    getLowestTndPrice(product) !== null ? String(getLowestTndPrice(product)) : ''
  );
  const [stock, setStock] = useState('');
  const [originalPrice, setOriginalPrice] = useState(
    metadata.original_price !== null && metadata.original_price !== undefined
      ? String(metadata.original_price)
      : ''
  );
  const [isNew, setIsNew] = useState(Boolean(metadata.is_new));
  const [isBestSeller, setIsBestSeller] = useState(Boolean(metadata.best_seller));
  const [isFlashSale, setIsFlashSale] = useState(Boolean(metadata.flash_sale));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(price);
    if (price.trim() === '' || !Number.isFinite(priceNum) || priceNum < 0) {
      setError('Entrez un prix valide.');
      return;
    }
    const stockNum = Number(stock);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setError('Entrez un stock valide.');
      return;
    }
    let originalPriceValue: number | null = null;
    if (originalPrice.trim() !== '') {
      originalPriceValue = Number(originalPrice);
      if (!Number.isFinite(originalPriceValue) || originalPriceValue < 0) {
        setError("L'ancien prix est invalide.");
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          price: priceNum,
          // Left empty: keep the stock of each variant as it is.
          ...(stock.trim() === '' ? {} : { stockCount: Math.floor(stockNum) }),
          originalPrice: originalPriceValue,
          isNew,
          isBestSeller,
          isFlashSale,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        product?: AdminProduct;
        error?: string;
      };
      if (!response.ok || !data.product) {
        setError(data.error || 'Impossible d’enregistrer le produit.');
        return;
      }
      onSaved(data.product);
    } catch {
      setError('Le serveur ne répond pas. Réessayez.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-product-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-5 sm:p-6 border-b border-light-outline-variant flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-light-surface-container-low shrink-0">
              {product.thumbnail ? (
                <Image
                  src={localImage(product.thumbnail)}
                  alt={product.title}
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant">
                  <Package className="w-5 h-5" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="edit-product-title"
                className="font-headline text-lg font-semibold text-light-on-surface line-clamp-2"
              >
                {product.title}
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant line-clamp-1">
                {product.handle} · {product.variants?.length ?? 0} variante(s)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-full hover:bg-light-surface-container-low flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-light-on-surface">
              Statut
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value === 'published' ? 'published' : 'draft')}
              className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="published">Publié (visible dans la boutique)</option>
              <option value="draft">Brouillon (masqué)</option>
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                Prix (TND)
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Appliqué à toutes les variantes du produit.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                Nouveau stock par variante
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                placeholder="Inchangé"
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-body text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Laissez vide pour ne rien changer. Actuellement : {getTotalStock(product) ?? 'non suivi'} au total.
              </span>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-light-on-surface">
              Ancien prix barré (TND) — optionnel
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="Ex: 189"
              className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-body text-sm text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="font-label text-xs font-semibold text-light-on-surface mb-1">
              Mise en avant
            </legend>
            {[
              {
                checked: isNew,
                set: setIsNew,
                label: 'Nouveauté',
              },
              {
                checked: isBestSeller,
                set: setIsBestSeller,
                label: 'Meilleure vente',
              },
              {
                checked: isFlashSale,
                set: setIsFlashSale,
                label: 'Vente flash',
              },
            ].map((option) => (
              <label
                key={option.label}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest cursor-pointer hover:bg-light-surface-container-low/60"
              >
                <input
                  type="checkbox"
                  checked={option.checked}
                  onChange={(e) => option.set(e.target.checked)}
                  className="w-4 h-4 accent-[#111111]"
                />
                <span className="font-body text-sm text-light-on-surface">
                  {option.label}
                </span>
              </label>
            ))}
          </fieldset>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-light-error-container text-light-on-error-container font-body text-xs font-medium"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-light-outline-variant font-label text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
