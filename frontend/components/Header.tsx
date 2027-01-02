'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, Menu, Package, Search, ShoppingBag, X } from 'lucide-react';
import { normalizeSearch } from '@/lib/products';
import { fmt } from '@/lib/i18n';
import { useStore } from './StoreProvider';
import { Logo } from './Logo';
import { Panel } from './Panel';

export function Header() {
  const { lang, t, cartCount, wishlist, setCartOpen, setWishlistOpen, setAccountOpen, categories } =
    useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const links = [
    ...categories.map((c) => ({
      href: `/shop?category=${c.key}`,
      label: lang === 'ar' ? c.nameAr : c.name,
    })),
    { href: '/shop?filter=new', label: t.newArrivals },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <div className="flex items-center gap-1 lg:gap-10">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t.menu}
            className="icon-btn -ms-3 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Logo />
          <nav className="hidden items-center gap-6 lg:flex" aria-label={t.mainNav}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[15px] font-medium decoration-2 underline-offset-8 hover:underline"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/shop?filter=flash"
              className="text-[15px] font-semibold text-light-secondary decoration-2 underline-offset-8 hover:underline"
            >
              {t.flashSale}
            </Link>
          </nav>
        </div>

        <div className="-me-2 flex items-center">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? t.close : t.search}
            aria-expanded={searchOpen}
            className="icon-btn"
          >
            {searchOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Search className="size-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label={t.account}
            className="icon-btn hidden sm:inline-flex"
          >
            <Package className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            aria-label={`${t.wishlist} (${wishlist.length})`}
            className="icon-btn"
          >
            <Heart className="size-5" aria-hidden="true" />
            <Count value={wishlist.length} />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t.cart} (${cartCount})`}
            className="icon-btn"
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            <Count value={cartCount} />
          </button>
        </div>
      </div>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}

      <Panel open={menuOpen} onClose={() => setMenuOpen(false)} title={t.menu} side="start">
        <nav className="flex flex-col" aria-label={t.mainNav}>
          {[
            { href: '/shop', label: t.allProducts },
            ...links,
            { href: '/shop?filter=best-sellers', label: t.bestSellers },
            { href: '/shop?filter=flash', label: t.flashSale },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="border-b border-line py-4 text-lg font-semibold"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setAccountOpen(true);
            }}
            className="flex items-center gap-3 py-5 text-start font-medium"
          >
            <Package className="size-5" aria-hidden="true" />
            {t.account}
          </button>
        </nav>
      </Panel>
    </header>
  );
}

function Count({ value }: { value: number }) {
  if (value === 0) return null;
  return (
    <span className="absolute end-0.5 top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold tabular-nums text-on-accent">
      {value}
    </span>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { lang, t, money, products } = useStore();
  const [query, setQuery] = useState('');
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = normalizeSearch(query.trim());
  const results = q
    ? products
        .filter((p) =>
          [p.name, p.nameAr, p.categoryLabel, p.categoryLabelAr].some((text) =>
            normalizeSearch(text).includes(q)
          )
        )
        .slice(0, 4)
    : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q) return;
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    onClose();
  };

  return (
    <div className="absolute inset-x-0 top-full max-h-[75dvh] overflow-y-auto border-b border-line bg-paper shadow-lg">
      <div className="wrap py-6">
        <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b-2 border-ink">
          <Search className="size-5 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.search}
            className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-mute"
          />
        </form>
        {q && (
          <div className="pt-5" aria-live="polite">
            {results.length === 0 ? (
              <p className="text-mute">{fmt(t.searchNone, { q: query.trim() })}</p>
            ) : (
              <>
                <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/product/${p.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-4 rounded-md p-2 hover:bg-stone"
                      >
                        <span className="relative size-16 shrink-0 overflow-hidden bg-stone">
                          {p.image && (
                            <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[15px] font-medium leading-snug">
                            {lang === 'ar' ? p.nameAr : p.name}
                          </span>
                          <span className="text-sm tabular-nums text-mute">{money(p.price)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={submit}
                  className="mt-4 text-[15px] font-semibold underline underline-offset-4"
                >
                  {fmt(t.searchAll, { q: query.trim() })}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
