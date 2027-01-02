import { localImage } from '@/lib/medusa';
import Link from 'next/link';
import Image from 'next/image';
import {
  Wallet,
  ShoppingCart,
  Package,
  AlertTriangle,
  ArrowRight,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import { AdminError } from '@/components/admin/AdminError';
import { formatTnd } from '@/lib/products';
import {
  getAdminOverview,
  type AdminOverview,
  type AdminProduct,
} from '@/lib/admin/medusa-admin';
import {
  getTotalStock,
  formatAdminDate,
  fulfillmentStatusLabel,
  paymentStatusLabel,
  shortOrderId,
} from '@/lib/admin/labels';

export const dynamic = 'force-dynamic';

function stockOf(product: AdminProduct): number {
  return getTotalStock(product) ?? 0;
}

export default async function AdminOverviewPage() {
  let overview: AdminOverview | null = null;
  let error: string | null = null;

  try {
    overview = await getAdminOverview();
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erreur inconnue.';
  }

  if (!overview) {
    return <AdminError message={error ?? 'Erreur inconnue.'} retryHref="/admin" />;
  }

  const recentOrders = overview.orders.slice(0, 5);
  const lowStock = [...overview.lowStock].sort((a, b) => stockOf(a) - stockOf(b)).slice(0, 6);
  const activePromotions = overview.promotions.filter((promo) => promo.status === 'active');

  const stats = [
    {
      label: "Chiffre d'affaires",
      value: formatTnd(overview.revenue),
      hint: `${overview.orderCount} commande${overview.orderCount > 1 ? 's' : ''} (hors annulées)`,
      icon: Wallet,
    },
    {
      label: 'Commandes',
      value: String(overview.orderCount),
      hint: `${overview.openOrders} à traiter`,
      icon: ShoppingCart,
    },
    {
      label: 'Produits',
      value: String(overview.products.length),
      hint: `${overview.publishedCount} publié${overview.publishedCount > 1 ? 's' : ''}`,
      icon: Package,
    },
    {
      label: 'Stock faible',
      value: String(overview.lowStock.length),
      hint: '5 unités ou moins',
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
          Vue d&apos;ensemble
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant">
          Résumé de la boutique, des commandes et du stock.
        </p>
      </header>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                  {stat.label}
                </span>
                <span className="w-9 h-9 rounded-xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
                {stat.value}
              </p>
              <p className="font-body text-xs text-light-on-surface-variant">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Recent orders */}
        <section className="xl:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-3">
            <h2 className="font-title text-base font-semibold text-light-on-surface">
              Commandes récentes
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 font-label text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              Tout voir
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="font-title text-base font-semibold text-light-on-surface">
                Aucune commande pour le moment
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
                Les commandes passées dans la boutique apparaissent ici.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low/60">
                    <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                      Commande
                    </th>
                    <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                      Date
                    </th>
                    <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                      Paiement
                    </th>
                    <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                      Livraison
                    </th>
                    <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant text-right">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-5 py-3.5 font-label text-sm font-semibold text-light-on-surface">
                        {shortOrderId(order)}
                      </td>
                      <td className="px-5 py-3.5 font-body text-xs text-light-on-surface-variant whitespace-nowrap">
                        {formatAdminDate(order.created_at)}
                      </td>
                      <td className="px-5 py-3.5 font-body text-xs text-light-on-surface-variant whitespace-nowrap">
                        {paymentStatusLabel(order.payment_status)}
                      </td>
                      <td className="px-5 py-3.5 font-body text-xs text-light-on-surface-variant whitespace-nowrap">
                        {fulfillmentStatusLabel(order.fulfillment_status)}
                      </td>
                      <td className="px-5 py-3.5 font-label text-sm font-semibold text-light-on-surface tabular-nums text-right whitespace-nowrap">
                        {formatTnd(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low stock */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-3">
            <h2 className="font-title text-base font-semibold text-light-on-surface">
              Stock faible
            </h2>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 font-label text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              Gérer
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <div className="p-6 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
              <p className="font-body text-sm text-light-on-surface-variant">
                Tous les produits ont un stock suffisant.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-light-outline-variant">
              {lowStock.map((product) => {
                const stock = stockOf(product);
                return (
                  <li key={product.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0">
                      {product.thumbnail ? (
                        <Image
                          src={localImage(product.thumbnail)}
                          alt={product.title}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant">
                          <Package className="w-4 h-4" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <p className="flex-1 min-w-0 font-title text-sm font-semibold text-light-on-surface line-clamp-1">
                      {product.title}
                    </p>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                        stock <= 0
                          ? 'bg-light-error-container text-light-on-error-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {stock} en stock
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Promotions */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-accent" aria-hidden="true" />
          <h2 className="font-title text-base font-semibold text-light-on-surface">
            Codes promo actifs ({activePromotions.length})
          </h2>
        </div>
        {activePromotions.length === 0 ? (
          <p className="font-body text-sm text-light-on-surface-variant">
            Aucun code promo actif.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {activePromotions.map((promo) => (
              <span
                key={promo.id}
                className="px-3 py-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-xs font-medium text-light-on-surface"
              >
                {promo.code}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
