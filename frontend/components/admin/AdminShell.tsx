'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  LogOut,
  ExternalLink,
  Loader2,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: '/admin/products', label: 'Produits', icon: Package },
  { href: '/admin/orders', label: 'Commandes', icon: ShoppingCart },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const medusaAdminUrl = `${
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000'
  }/app`;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/login', { method: 'DELETE' });
    } catch {
      // The cookie may still exist; the login page will handle it.
    }
    router.replace('/admin/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen lg:flex bg-light-background">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-light-outline-variant bg-light-surface-container-lowest">
        <div className="h-16 px-6 flex items-center gap-2 border-b border-light-outline-variant shrink-0">
          <Link
            href="/admin"
            className="font-display text-xl font-semibold tracking-tight text-light-primary whitespace-nowrap"
          >
            tecommerce<span className="text-accent">.</span>
          </Link>
          <span className="px-2 py-0.5 rounded-md bg-light-primary text-light-on-primary font-label text-[10px] font-semibold uppercase tracking-wide">
            Admin
          </span>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1" aria-label="Navigation admin">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-light-outline-variant flex flex-col gap-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
            Voir la boutique
          </Link>
          <a
            href={medusaAdminUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            Medusa Admin
          </a>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm font-semibold text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="h-14 px-4 flex items-center justify-between gap-3">
          <Link
            href="/admin"
            className="font-display text-lg font-semibold tracking-tight text-light-primary whitespace-nowrap"
          >
            tecommerce<span className="text-accent">.</span>{' '}
            <span className="font-label text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
              Admin
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/"
              aria-label="Voir la boutique"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              <Store className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Déconnexion"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container cursor-pointer disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        <nav className="px-4 pb-3 flex gap-1.5 overflow-x-auto" aria-label="Navigation admin">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <main className="flex-1 min-w-0 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}
