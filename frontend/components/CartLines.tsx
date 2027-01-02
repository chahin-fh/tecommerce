'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus } from 'lucide-react';
import { ONE_SIZE } from '@/lib/products';
import { useStore } from './StoreProvider';

/** Editable cart rows, shared by the cart drawer and the checkout summary. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { lang, t, money, cart, getProductById, updateCartQuantity, removeFromCart } = useStore();

  return (
    <ul className="divide-y divide-line">
      {cart.map((item, idx) => {
        const product = getProductById(item.productId);
        const name = lang === 'ar' && product ? product.nameAr : item.name;
        const color = product?.colors.find((c) => c.name === item.color);
        return (
          <li key={item.lineId ?? item.variantId} className="flex gap-4 py-4 first:pt-0">
            <Link
              href={`/product/${item.slug}`}
              onClick={onNavigate}
              tabIndex={-1}
              aria-hidden="true"
              className="relative h-24 w-20 shrink-0 overflow-hidden bg-stone"
            >
              {product?.image && (
                <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={onNavigate}
                    className="text-[15px] font-semibold leading-snug hover:underline"
                  >
                    {name}
                  </Link>
                  <p className="text-sm text-mute">
                    {[item.size === ONE_SIZE ? '' : item.size, lang === 'ar' ? color?.nameAr ?? item.color : item.color]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
                <span className="shrink-0 text-[15px] font-semibold tabular-nums">
                  {money(item.price * item.quantity)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <QuantityStepper
                  value={item.quantity}
                  onDecrease={() => updateCartQuantity(idx, -1)}
                  onIncrease={() => updateCartQuantity(idx, 1)}
                />
                <button
                  type="button"
                  onClick={() => removeFromCart(idx)}
                  aria-label={`${t.remove} ${name}`}
                  className="text-sm text-mute underline underline-offset-4 hover:text-ink"
                >
                  {t.remove}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function QuantityStepper({
  value,
  max,
  large = false,
  onDecrease,
  onIncrease,
}: {
  value: number;
  max?: number | null;
  large?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const { t } = useStore();
  const button = `flex items-center justify-center rounded-full hover:bg-stone disabled:opacity-30 ${
    large ? 'size-12' : 'size-9'
  }`;
  return (
    <div className="inline-flex items-center rounded-full border border-line" role="group" aria-label={t.quantity}>
      <button type="button" onClick={onDecrease} aria-label={t.decrease} disabled={large && value <= 1} className={button}>
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-7 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label={t.increase}
        disabled={max != null && value >= max}
        className={button}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
