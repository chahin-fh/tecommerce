'use client';

import React, { useEffect, useState } from 'react';
import { trackOrder, type TrackedOrder, type TrackingStatus } from '@/lib/medusa';
import { useStore, type OrderRecord } from './StoreProvider';

const STEPS: TrackingStatus[] = ['confirmed', 'preparing', 'shipped', 'delivered'];

export function OrderTracking() {
  const { t, orders } = useStore();
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setResult(null);
    try {
      const order = await trackOrder(number, phone);
      if (order) setResult(order);
      else setMessage(t.trackNotFound);
    } catch {
      setMessage(t.trackError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-[15px] text-mute">{t.trackSub}</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.orderNumber}
            <input
              required
              inputMode="numeric"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="12"
              className="field"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.phone}
            <input
              required
              type="tel"
              dir="ltr"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="52 123 456"
              className="field"
            />
          </label>
        </div>
        <button type="submit" disabled={busy} className="btn btn-ink">
          {t.track}
        </button>
        <div aria-live="polite">
          {message && <p className="text-[15px] text-light-error">{message}</p>}
          {result && (
            <div className="rounded-md bg-stone p-4">
              <p className="mb-3 font-semibold">
                {t.order} #{result.display_id}
              </p>
              <Progress status={result.status} />
            </div>
          )}
        </div>
      </form>

      {orders.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">{t.myOrders}</h3>
          <ul className="divide-y divide-line border-y border-line">
            {orders.slice(0, 5).map((order) => (
              <SavedOrder key={order.id} order={order} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SavedOrder({ order }: { order: OrderRecord }) {
  const { lang, t, money } = useStore();
  const [status, setStatus] = useState<TrackingStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    trackOrder(order.id, order.phone)
      .then((live) => !cancelled && setStatus(live?.status ?? null))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [order.id, order.phone]);

  // Orders saved by older versions hold an already formatted date.
  const date = new Date(order.createdAt);
  const label = Number.isNaN(date.getTime())
    ? order.createdAt
    : date.toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex justify-between gap-4">
        <div>
          <p className="font-semibold">
            {t.order} #{order.id}
          </p>
          <p className="text-sm text-mute">{label}</p>
        </div>
        <span className="font-semibold tabular-nums">{money(order.total)}</span>
      </div>
      {status && <Progress status={status} />}
    </li>
  );
}

function Progress({ status }: { status: TrackingStatus }) {
  const { t } = useStore();
  if (status === 'canceled') {
    return <p className="text-[15px] font-semibold text-light-error">{t.st_canceled}</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <div>
      <div className="grid grid-cols-4 gap-1" aria-hidden="true">
        {STEPS.map((step, i) => (
          <span key={step} className={`h-1.5 rounded-full ${i <= current ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>
      <p className="mt-2 text-[15px] font-semibold">{t[`st_${status}`]}</p>
    </div>
  );
}
