'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ShoppingCart,
  X,
  ChevronRight,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Ban,
  MapPin,
  Phone,
  Mail,
  Package,
} from 'lucide-react';
import { localImage } from '@/lib/medusa';
import { formatTnd } from '@/lib/products';
import type { AdminOrder } from '@/lib/admin/medusa-admin';
import {
  formatAdminDate,
  fulfillmentStatusLabel,
  orderStatusLabel,
  paymentStatusLabel,
  shortOrderId,
} from '@/lib/admin/labels';

type OrderFilter = 'all' | 'open' | 'canceled';

function orderBadgeClass(status: string): string {
  if (status === 'canceled') return 'bg-light-error-container text-light-on-error-container';
  if (status === 'completed') return 'bg-success-container text-on-success-container';
  return 'bg-light-secondary-container text-light-on-secondary-container';
}

function paymentBadgeClass(status?: string | null): string {
  if (status === 'captured') return 'bg-success-container text-on-success-container';
  if (status === 'refunded' || status === 'partially_refunded' || status === 'canceled') {
    return 'bg-light-error-container text-light-on-error-container';
  }
  return 'bg-light-surface-container-high text-light-on-surface-variant';
}

function fulfillmentBadgeClass(status?: string | null): string {
  if (status === 'fulfilled' || status === 'shipped') {
    return 'bg-success-container text-on-success-container';
  }
  if (status === 'canceled' || status === 'returned') {
    return 'bg-light-error-container text-light-on-error-container';
  }
  return 'bg-light-surface-container-high text-light-on-surface-variant';
}

function isOpenOrder(order: AdminOrder): boolean {
  return (
    order.status !== 'canceled' &&
    order.status !== 'completed' &&
    order.fulfillment_status !== 'fulfilled' &&
    order.fulfillment_status !== 'canceled'
  );
}

function customerName(order: AdminOrder): string {
  const fromMeta = order.metadata?.customer_name;
  if (typeof fromMeta === 'string' && fromMeta.trim()) return fromMeta;
  const address = order.shipping_address;
  const name = [address?.first_name, address?.last_name].filter(Boolean).join(' ').trim();
  return name || order.email || 'Client invité';
}

function customerPhone(order: AdminOrder): string {
  const fromMeta = order.metadata?.phone;
  if (typeof fromMeta === 'string' && fromMeta.trim()) return fromMeta;
  return order.shipping_address?.phone || '—';
}

export function OrdersClient({ initialOrders }: { initialOrders: AdminOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      open: orders.filter(isOpenOrder).length,
      canceled: orders.filter((o) => o.status === 'canceled').length,
    }),
    [orders]
  );

  const filtered = useMemo(
    () =>
      orders.filter((order) => {
        if (filter === 'open') return isOpenOrder(order);
        if (filter === 'canceled') return order.status === 'canceled';
        return true;
      }),
    [orders, filter]
  );

  const selected = selectedId ? orders.find((order) => order.id === selectedId) ?? null : null;

  const openOrder = (id: string) => {
    setSelectedId(id);
    setCancelError(null);
  };

  const closeOrder = () => {
    setSelectedId(null);
    setCancelError(null);
  };

  const handleCancel = async () => {
    if (!selected) return;
    const confirmed = window.confirm(
      `Annuler la commande ${shortOrderId(selected)} ? Cette action est définitive.`
    );
    if (!confirmed) return;

    setCancelling(true);
    setCancelError(null);
    try {
      const response = await fetch(`/api/admin/orders/${selected.id}/cancel`, {
        method: 'POST',
      });
      const data = (await response.json().catch(() => ({}))) as {
        order?: AdminOrder;
        error?: string;
      };
      if (!response.ok || !data.order) {
        setCancelError(data.error || 'Impossible d’annuler la commande.');
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === selected.id ? { ...order, ...data.order } : order
        )
      );
      setToast(`Commande ${shortOrderId(selected)} annulée.`);
    } catch {
      setCancelError('Le serveur ne répond pas. Réessayez.');
    } finally {
      setCancelling(false);
    }
  };

  const filters: { key: OrderFilter; label: string }[] = [
    { key: 'all', label: `Toutes (${counts.all})` },
    { key: 'open', label: `À traiter (${counts.open})` },
    { key: 'canceled', label: `Annulées (${counts.canceled})` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-semibold text-light-on-surface">
          Commandes
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant">
          Suivez les commandes, les paiements et les livraisons.
        </p>
      </header>

      <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filtrer les commandes">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            aria-pressed={filter === item.key}
            className={`px-3.5 py-2 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
              filter === item.key
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-title text-base font-semibold text-light-on-surface">
              Aucune commande
            </p>
            <p className="font-body text-sm text-light-on-surface-variant">
              Les nouvelles commandes de la boutique apparaissent ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low/60">
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Commande
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Date
                  </th>
                  <th className="px-5 py-3 font-label text-xs font-semibold text-light-on-surface-variant">
                    Client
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
                  <th className="px-3 py-3" aria-label="Détails" />
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => openOrder(order.id)}
                    className="hover:bg-light-surface-container-low/40 cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openOrder(order.id);
                        }}
                        className="font-label text-sm font-semibold text-light-on-surface hover:underline cursor-pointer"
                      >
                        {shortOrderId(order)}
                      </button>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        {order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0}{' '}
                        article(s)
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-body text-xs text-light-on-surface-variant whitespace-nowrap">
                      {formatAdminDate(order.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-title text-sm font-semibold text-light-on-surface whitespace-nowrap">
                        {customerName(order)}
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant line-clamp-1">
                        {order.email || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${paymentBadgeClass(
                          order.payment_status
                        )}`}
                      >
                        {paymentStatusLabel(order.payment_status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${fulfillmentBadgeClass(
                          order.fulfillment_status
                        )}`}
                      >
                        {fulfillmentStatusLabel(order.fulfillment_status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-label text-sm font-semibold text-light-on-surface tabular-nums text-right whitespace-nowrap">
                      {formatTnd(order.total)}
                    </td>
                    <td className="px-3 py-3.5 text-light-on-surface-variant">
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/45 backdrop-blur-[2px]"
          onClick={closeOrder}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-5 sm:p-6 border-b border-light-outline-variant flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="order-detail-title"
                    className="font-headline text-xl font-semibold text-light-on-surface"
                  >
                    Commande {shortOrderId(selected)}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-[11px] font-semibold ${orderBadgeClass(
                      selected.status
                    )}`}
                  >
                    {orderStatusLabel(selected.status)}
                  </span>
                </div>
                <p className="font-body text-xs text-light-on-surface-variant mt-1">
                  {formatAdminDate(selected.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeOrder}
                aria-label="Fermer"
                className="w-9 h-9 rounded-full hover:bg-light-surface-container-low flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-6">
              {/* Status summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-light-surface-container-low p-3.5">
                  <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wide">
                    Paiement
                  </p>
                  <p className="font-title text-sm font-semibold text-light-on-surface mt-1">
                    {paymentStatusLabel(selected.payment_status)}
                  </p>
                </div>
                <div className="rounded-xl bg-light-surface-container-low p-3.5">
                  <p className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wide">
                    Livraison
                  </p>
                  <p className="font-title text-sm font-semibold text-light-on-surface mt-1">
                    {fulfillmentStatusLabel(selected.fulfillment_status)}
                  </p>
                </div>
              </div>

              {/* Items */}
              <section className="flex flex-col gap-3">
                <h3 className="font-title text-sm font-semibold text-light-on-surface">
                  Articles
                </h3>
                <div className="flex flex-col divide-y divide-light-outline-variant border border-light-outline-variant rounded-xl overflow-hidden">
                  {(selected.items ?? []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3.5">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0">
                        {item.thumbnail ? (
                          <Image
                            src={localImage(item.thumbnail)}
                            alt={item.product_title || item.title || 'Article'}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant">
                            <Package className="w-4 h-4" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-sm font-semibold text-light-on-surface line-clamp-1">
                          {item.product_title || item.title || 'Article'}
                        </p>
                        <p className="font-body text-xs text-light-on-surface-variant">
                          {item.variant_title || item.variant?.title || '—'} · Qté {item.quantity}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-label text-sm font-semibold text-light-on-surface tabular-nums">
                          {formatTnd(
                            item.total ?? (item.unit_price ?? 0) * item.quantity
                          )}
                        </p>
                        <p className="font-body text-[11px] text-light-on-surface-variant tabular-nums">
                          {formatTnd(item.unit_price ?? 0)} / unité
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Customer */}
              <section className="flex flex-col gap-3">
                <h3 className="font-title text-sm font-semibold text-light-on-surface">
                  Client &amp; livraison
                </h3>
                <div className="rounded-xl bg-light-surface-container-low p-4 flex flex-col gap-2.5 font-body text-sm text-light-on-surface">
                  <p className="font-title font-semibold">{customerName(selected)}</p>
                  <p className="flex items-center gap-2 text-light-on-surface-variant">
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{customerPhone(selected)}</span>
                  </p>
                  <p className="flex items-center gap-2 text-light-on-surface-variant break-all">
                    <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {selected.email || '—'}
                  </p>
                  <p className="flex items-start gap-2 text-light-on-surface-variant">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {[
                        selected.shipping_address?.address_1,
                        selected.shipping_address?.address_2,
                        selected.shipping_address?.city,
                        selected.shipping_address?.province,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'Adresse non renseignée'}
                    </span>
                  </p>
                  {typeof selected.metadata?.payment_method === 'string' && (
                    <p className="text-xs text-light-on-surface-variant pt-1 border-t border-light-outline-variant">
                      Mode de paiement :{' '}
                      <span className="font-semibold text-light-on-surface">
                        {selected.metadata.payment_method === 'cod'
                          ? 'Paiement à la livraison'
                          : selected.metadata.payment_method === 'konnect'
                          ? 'Konnect / Carte'
                          : selected.metadata.payment_method}
                      </span>
                    </p>
                  )}
                </div>
              </section>

              {/* Totals */}
              <section className="flex flex-col gap-2 font-body text-sm">
                <div className="flex items-center justify-between text-light-on-surface-variant">
                  <span>Sous-total</span>
                  <span className="tabular-nums">
                    {formatTnd(selected.subtotal ?? selected.total)}
                  </span>
                </div>
                {(selected.discount_total ?? 0) > 0 && (
                  <div className="flex items-center justify-between text-success">
                    <span>Réduction</span>
                    <span className="tabular-nums">
                      -{formatTnd(selected.discount_total ?? 0)}
                    </span>
                  </div>
                )}
                {(selected.shipping_total ?? 0) > 0 && (
                  <div className="flex items-center justify-between text-light-on-surface-variant">
                    <span>Livraison</span>
                    <span className="tabular-nums">
                      {formatTnd(selected.shipping_total ?? 0)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant">
                  <span className="font-title text-base font-semibold text-light-on-surface">
                    Total
                  </span>
                  <span className="font-headline text-xl font-semibold text-light-on-surface tabular-nums">
                    {formatTnd(selected.total)}
                  </span>
                </div>
              </section>

              {cancelError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-light-error-container text-light-on-error-container font-body text-xs font-medium"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  {cancelError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-between sm:items-center">
                {selected.status !== 'canceled' ? (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-light-error/30 text-light-error font-label text-sm font-semibold hover:bg-light-error-container transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {cancelling ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Ban className="w-4 h-4" aria-hidden="true" />
                    )}
                    {cancelling ? 'Annulation...' : 'Annuler la commande'}
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={closeOrder}
                  className="px-5 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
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
