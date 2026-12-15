"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";
import {
  formatTnd,
  normalizeSearch,
} from "@/lib/products";
import { useStore } from "./StoreProvider";

export function Header() {
  const {
    lang,
    t,
    cartCount,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setAccountOpen,
    products,
    categories,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menus after navigation.
  useEffect(() => {
    setMobileMenuOpen(false);
    setMegaMenuOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  const searchResults =
    searchQuery.trim().length > 0
      ? products.filter((p) => {
          const q = normalizeSearch(searchQuery);
          return (
            normalizeSearch(p.name).includes(q) ||
            normalizeSearch(p.nameAr).includes(q) ||
            normalizeSearch(p.categoryLabel).includes(q) ||
            normalizeSearch(p.categoryLabelAr).includes(q)
          );
        }).slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand & Nav */}
        <div className="flex items-center gap-4 lg:gap-8">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-tight text-light-primary whitespace-nowrap shrink-0"
          >
            tecommerce<span className="text-accent">.</span>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-6"
            aria-label="Navigation principale"
          >
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <Link
                href="/shop"
                className={`inline-flex items-center gap-1 font-label text-sm font-semibold py-2 whitespace-nowrap shrink-0 transition-colors ${
                  pathname === "/shop"
                    ? "text-light-primary border-b-2 border-light-primary"
                    : "text-light-on-surface hover:text-light-primary"
                }`}
              >
                <span>{t.categories}</span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </Link>

              {megaMenuOpen && (
                <div className="grid grid-cols-4 gap-4 absolute left-0 top-full w-[660px] bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-lg z-50">
                  {categories.map((cat) => (
                    <Link
                      key={cat.key}
                      href={`/shop?category=${cat.key}`}
                      onClick={() => setMegaMenuOpen(false)}
                      className="flex flex-col gap-1 p-3 rounded-xl hover:bg-light-surface-container-low transition-colors"
                    >
                      <span className="font-title text-sm font-semibold text-light-on-surface">
                        {lang === "ar" ? cat.nameAr : cat.name}
                      </span>
                      <span className="font-body text-xs text-light-on-surface-variant">
                        {lang === "ar" ? cat.subtitleAr : cat.subtitle}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href={
                pathname === "/" ? "#best-sellers" : "/shop?filter=best-sellers"
              }
              className="font-label text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 transition-colors"
            >
              {t.bestSellers}
            </Link>
            <Link
              href={pathname === "/" ? "#new-arrivals" : "/shop?filter=new"}
              className="font-label text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0 transition-colors"
            >
              {t.newArrivals}
            </Link>
            <Link
              href={pathname === "/" ? "#flash-sale" : "/shop?filter=flash"}
              className="font-label text-sm font-semibold text-light-secondary hover:opacity-80 whitespace-nowrap shrink-0 transition-opacity"
            >
              {t.flashSale}
            </Link>
          </nav>
        </div>

        {/* Search Bar */}
        <div
          ref={searchRef}
          className="hidden md:flex flex-1 min-w-0 max-w-md relative"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex items-center w-full"
          >
            <Search
              className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-full bg-light-surface-container-low border border-light-outline-variant pl-10 pr-4 py-2 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
            />
          </form>

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg overflow-hidden z-50">
              {searchResults.length > 0 ? (
                <div className="divide-y divide-light-outline-variant">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      onClick={() => {
                        setSearchFocused(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center gap-3 p-3 hover:bg-light-surface-container-low transition-colors"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0">
                        {p.image && (
                          <Image
                            src={p.image}
                            alt={p.name}
                            width={44}
                            height={44}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-sm font-semibold text-light-on-surface truncate">
                          {lang === "ar" ? p.nameAr : p.name}
                        </p>
                        <p className="font-body text-xs text-light-on-surface-variant">
                          {lang === "ar" ? p.categoryLabelAr : p.categoryLabel}
                        </p>
                      </div>
                      <span className="font-label text-xs font-semibold text-light-on-surface tabular-nums shrink-0">
                        {formatTnd(p.price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full py-2.5 text-center font-label text-xs font-semibold text-light-primary bg-light-surface-container-low hover:bg-light-surface-container cursor-pointer"
                  >
                    Voir tous les résultats pour &quot;{searchQuery}&quot;
                  </button>
                </div>
              ) : (
                <div className="p-4 text-center font-body text-sm text-light-on-surface-variant">
                  Aucun article trouvé pour &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label="Mon compte"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <User className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            aria-label="Favoris"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <Heart className="w-5 h-5" aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Ouvrir le panier"
            className="relative inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent text-on-accent font-label text-[11px] font-semibold tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (slides in from the left) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-50 lg:hidden bg-light-primary/40 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs sm:max-w-sm h-full bg-light-surface-container-lowest flex flex-col shadow-xl"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-light-outline-variant shrink-0">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display text-xl font-semibold tracking-tight text-light-primary"
                >
                  tecommerce<span className="text-accent">.</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative flex items-center w-full md:hidden"
                >
                  <Search
                    className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-full bg-light-surface-container-low border border-light-outline-variant pl-10 pr-4 py-2 font-body text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </form>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.key}
                      href={`/shop?category=${cat.key}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2.5 rounded-lg bg-light-surface-container-low font-label text-sm font-semibold text-light-on-surface"
                    >
                      {lang === "ar" ? cat.nameAr : cat.name}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 pt-2 border-t border-light-outline-variant">
                  <Link
                    href="/shop"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-sm font-semibold text-light-primary"
                  >
                    Catalogue complet
                  </Link>
                  <Link
                    href="/shop?filter=best-sellers"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-sm font-semibold text-light-on-surface-variant"
                  >
                    {t.bestSellers}
                  </Link>
                  <Link
                    href="/shop?filter=flash"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-sm font-semibold text-light-secondary"
                  >
                    {t.flashSale}
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
