'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { EXPRESS_GOVERNORATES, GOVERNORATES_AR, ONE_SIZE, TUNISIA_GOVERNORATES } from '@/lib/products';
import { fmt } from '@/lib/i18n';
import { useStore, type OrderRecord, type ShippingCode } from './StoreProvider';
import { GlobalDrawers } from './GlobalDrawers';
import { CartLines } from './CartLines';
import { Logo } from './Logo';

type FieldName = 'name' | 'phone' | 'email' | 'city' | 'address';

const EMPTY: Record<FieldName, string> = { name: '', phone: '', email: '', city: '', address: '' };

/** "+216 52 123 456" -> "52123456", or null when it is not a Tunisian number. */
function normalizePhone(value: string): string | null {
  const digits = value.replace(/\D/g, '').replace(/^(00)?216(?=\d{8}$)/, '');
  return /^[2-9]\d{7}$/.test(digits) ? digits : null;
}

function formatPhone(digits: string): string {
  return digits.replace(/^(\d{2})(\d{3})(\d{3})$/, '+216 $1 $2 $3');
}

/** "M, Noir", or nothing for a product sold in one version. */
function orderOptions(item: { size: string; color: string }): string {
  return [item.size === ONE_SIZE ? '' : item.size, item.color].filter(Boolean).join(', ');
}

export function CheckoutClient() {
  const {
    lang,
    t,
    money,
    cart,
    cartSubtotal,
    discountTotal,
    getShippingFee,
    appliedPromo,
    applyPromoCode,
    placeOrder,
    showToast,
  } = useStore();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [governorate, setGovernorate] = useState<string>('Tunis');
  const [mode, setMode] = useState<ShippingCode>('standard');
  const [promo, setPromo] = useState('');
  const [promoError, setPromoError] = useState(false);
  const [promoBusy, setPromoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmed, setConfirmed] = useState<OrderRecord | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const expressFee = EXPRESS_GOVERNORATES.includes(governorate) ? getShippingFee('express') : null;
  // Falls back to standard when the governorate no longer allows express.
  const shipping: ShippingCode = mode === 'express' && expressFee !== null ? 'express' : 'standard';
  const fee = cart.length === 0 ? 0 : getShippingFee(shipping) ?? 0;
  const total = Math.max(0, cartSubtotal - discountTotal) + fee;
  const feeLabel = (amount: number) => (amount === 0 ? t.free : money(amount));

  const messages: Record<FieldName, string> = {
    name: t.errName,
    phone: t.errPhone,
    email: t.errEmail,
    city: t.errCity,
    address: t.errAddress,
  };

  const isValid = (field: FieldName, value: string): boolean => {
    const text = value.trim();
    if (field === 'name') return text.split(/\s+/).length >= 2;
    if (field === 'phone') return normalizePhone(text) !== null;
    if (field === 'email') return !text || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
    return text.length >= (field === 'address' ? 5 : 2);
  };

  const input = (field: FieldName) => ({
    id: `checkout-${field}`,
    name: field,
    value: values[field],
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `checkout-${field}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setValues((v) => ({ ...v, [field]: value }));
      if (errors[field] && isValid(field, value)) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    onBlur: () => {
      if (values[field] && !isValid(field, values[field])) {
        setErrors((prev) => ({ ...prev, [field]: messages[field] }));
      }
    },
  });

  const handlePromo = async () => {
    const code = promo.trim().toUpperCase();
    if (!code) return;
    setPromoBusy(true);
    const ok = await applyPromoCode(code);
    setPromoBusy(false);
    setPromoError(!ok);
    if (ok) {
      setPromo('');
      showToast(fmt(t.promoApplied, { code }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = (Object.keys(EMPTY) as FieldName[]).filter((f) => !isValid(f, values[f]));
    setErrors(Object.fromEntries(invalid.map((f) => [f, messages[f]])));
    if (invalid.length) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${invalid[0]}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    setFailed(false);
    try {
      const order = await placeOrder({
        customerName: values.name.trim(),
        phone: normalizePhone(values.phone)!,
        email: values.email.trim() || undefined,
        governorate,
        city: values.city.trim(),
        address: values.address.trim(),
        shipping,
      });
      setConfirmed(order);
      window.scrollTo({ top: 0 });
    } catch (error) {
      console.error('Order failed:', error);
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Logo />
          <Link href="/shop" className="flex items-center gap-2 text-[15px] font-medium hover:underline">
            <ArrowLeft className="flip-rtl size-4" aria-hidden="true" />
            {t.backToShop}
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {confirmed ? (
          <Confirmation order={confirmed} />
        ) : cart.length === 0 ? (
          <div className="wrap flex flex-1 flex-col items-start justify-center gap-3 py-24">
            <h1 className="display text-3xl lg:text-5xl">{t.emptyCart}</h1>
            <p className="text-mute">{t.emptyCartSub}</p>
            <Link href="/shop" className="btn btn-ink mt-3">{t.explore}</Link>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="grid flex-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
          >
            <div className="flex flex-col gap-10 px-[clamp(1rem,3.5vw,3rem)] py-10 lg:pe-16 lg:py-14 min-[1440px]:ps-[calc((100vw-1440px)/2+3rem)]">
              <div>
                <h1 className="display text-3xl lg:text-4xl">{t.checkoutTitle}</h1>
                <p className="mt-2 text-mute">{t.checkoutSub}</p>
              </div>

              <Section title={t.contact}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t.fullName} name="name" error={errors.name}>
                    <input type="text" autoComplete="name" className="field" {...input('name')} />
                  </Field>
                  <Field label={t.phone} name="phone" error={errors.phone}>
                    <input
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      placeholder="52 123 456"
                      className="field"
                      {...input('phone')}
                    />
                  </Field>
                </div>
                <Field label={t.emailOptional} name="email" error={errors.email}>
                  <input type="email" dir="ltr" autoComplete="email" className="field" {...input('email')} />
                </Field>
              </Section>

              <Section title={t.deliveryAddress}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t.governorate} name="governorate">
                    <select
                      id="checkout-governorate"
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="field"
                    >
                      {TUNISIA_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>{lang === 'ar' ? GOVERNORATES_AR[g] : g}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t.city} name="city" error={errors.city}>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      placeholder={t.cityPlaceholder}
                      className="field"
                      {...input('city')}
                    />
                  </Field>
                </div>
                <Field label={t.streetAddress} name="address" error={errors.address}>
                  <input
                    type="text"
                    autoComplete="street-address"
                    placeholder={t.streetPlaceholder}
                    className="field"
                    {...input('address')}
                  />
                </Field>
              </Section>

              <Section title={t.deliveryMode}>
                <div className="overflow-hidden rounded-md border border-line">
                  <Choice
                    name="shipping"
                    checked={shipping === 'standard'}
                    onChange={() => setMode('standard')}
                    title={t.standard}
                    text={t.standardSub}
                    aside={feeLabel(getShippingFee('standard') ?? 0)}
                  />
                  <Choice
                    name="shipping"
                    checked={shipping === 'express'}
                    disabled={expressFee === null}
                    onChange={() => setMode('express')}
                    title={t.express}
                    text={t.expressSub}
                    aside={expressFee === null ? undefined : feeLabel(expressFee)}
                  />
                </div>
              </Section>

              <Section title={t.payment}>
                <div className="overflow-hidden rounded-md border border-line">
                  <Choice name="payment" checked onChange={() => undefined} title={t.cod} text={t.codSub} />
                  <Choice
                    name="payment"
                    checked={false}
                    disabled
                    onChange={() => undefined}
                    title={t.card}
                    text={t.soon}
                  />
                </div>
              </Section>
            </div>

            <aside className="bg-stone px-[clamp(1rem,3.5vw,3rem)] py-10 lg:ps-12 lg:py-14 min-[1440px]:pe-[calc((100vw-1440px)/2+3rem)]">
              <div className="flex flex-col gap-6 lg:sticky lg:top-10">
                <h2 className="text-xl font-bold">{t.summary}</h2>
                <CartLines />

                <div className="border-t border-line pt-6">
                  <label htmlFor="checkout-promo" className="mb-1.5 block text-sm font-medium">{t.promo}</label>
                  <div className="flex gap-2">
                    <input
                      id="checkout-promo"
                      type="text"
                      dir="ltr"
                      autoComplete="off"
                      value={promo}
                      aria-invalid={promoError}
                      onChange={(e) => {
                        setPromo(e.target.value);
                        setPromoError(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handlePromo();
                        }
                      }}
                      className="field uppercase"
                    />
                    <button type="button" onClick={handlePromo} disabled={promoBusy} className="btn btn-line px-5">
                      {t.apply}
                    </button>
                  </div>
                  <p role="status" className="text-sm text-light-error">
                    {promoError && <span className="mt-2 block">{t.promoInvalid}</span>}
                  </p>
                </div>

                <dl className="flex flex-col gap-2">
                  <Row label={t.subtotal} value={money(cartSubtotal)} />
                  {discountTotal > 0 && (
                    <Row
                      label={`${t.discount}${appliedPromo ? ` (${appliedPromo})` : ''}`}
                      value={`-${money(discountTotal)}`}
                      className="text-success"
                    />
                  )}
                  <Row label={t.shipping} value={feeLabel(fee)} />
                  <Row
                    label={t.toPay}
                    value={money(total)}
                    className="mt-2 border-t border-line pt-4 text-xl font-bold"
                  />
                </dl>

                <div>
                  <button type="submit" disabled={submitting} className="btn btn-ink min-h-14 w-full text-base">
                    {submitting ? t.processing : t.confirm}
                  </button>
                  <div role="alert">
                    {failed && <p className="mt-3 text-[15px] text-light-error">{t.orderFailed}</p>}
                  </div>
                </div>
              </div>
            </aside>
          </form>
        )}
      </main>

      <GlobalDrawers />
    </div>
  );
}

function Confirmation({ order }: { order: OrderRecord }) {
  const { lang, t, money, setAccountOpen } = useStore();
  const governorate =
    lang === 'ar'
      ? GOVERNORATES_AR[order.governorate as keyof typeof GOVERNORATES_AR] ?? order.governorate
      : order.governorate;
  const [before, after] = t.confirmedSub.split('{phone}');

  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="flex flex-col justify-center gap-6 bg-accent px-[clamp(1rem,3.5vw,3rem)] py-14 text-on-accent">
        <span className="flex size-14 items-center justify-center rounded-full bg-ink text-white">
          <Check className="size-7" aria-hidden="true" />
        </span>
        <h1 className="display text-4xl lg:text-5xl">{t.confirmedTitle}</h1>
        <p className="max-w-[46ch] text-lg leading-relaxed">
          {before}
          <strong dir="ltr" className="whitespace-nowrap tabular-nums">{formatPhone(order.phone)}</strong>
          {after}
        </p>
      </div>
      <div className="flex flex-col justify-center gap-8 px-[clamp(1rem,3.5vw,3rem)] py-14 lg:px-16">
        <div>
          <p className="text-mute">{t.orderNumber}</p>
          <p className="display text-5xl tabular-nums">#{order.id}</p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-4 py-3">
              <span>
                {item.quantity} × {item.name}
                {orderOptions(item) && <span className="text-mute"> ({orderOptions(item)})</span>}
              </span>
              <span className="shrink-0 tabular-nums">{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2">
          <Row label={t.recipient} value={order.customerName} />
          <Row label={t.deliveryAddress} value={`${order.address}, ${order.city}, ${governorate}`} />
          <Row label={t.payment} value={t.cod} />
          <Row label={t.shipping} value={order.shippingFee === 0 ? t.free : money(order.shippingFee)} />
          <Row label={t.toPay} value={money(order.total)} className="mt-2 text-xl font-bold" />
        </dl>
        <div className="flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-ink">{t.keepShopping}</Link>
          <button type="button" onClick={() => setAccountOpen(true)} className="btn btn-line">
            {t.trackOrder}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`checkout-${name}`} className="text-sm font-medium">{label}</label>
      {children}
      {error && (
        <p id={`checkout-${name}-error`} className="text-sm text-light-error">{error}</p>
      )}
    </div>
  );
}

function Choice({
  name,
  checked,
  disabled,
  onChange,
  title,
  text,
  aside,
}: {
  name: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  title: string;
  text: string;
  aside?: string;
}) {
  return (
    <label
      className={`flex items-center gap-4 border-b border-line p-4 last:border-b-0 ${
        disabled ? 'cursor-not-allowed text-mute' : 'cursor-pointer'
      } ${checked ? 'bg-stone' : ''}`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="size-5 shrink-0 accent-ink"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-[15px] text-mute">{text}</span>
      </span>
      {aside && <span className="shrink-0 font-semibold tabular-nums">{aside}</span>}
    </label>
  );
}

function Row({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`flex justify-between gap-6 ${className}`}>
      <dt>{label}</dt>
      <dd className="text-end tabular-nums">{value}</dd>
    </div>
  );
}
