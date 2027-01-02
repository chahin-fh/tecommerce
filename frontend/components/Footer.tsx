'use client';

import Link from 'next/link';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/site';
import { useStore } from './StoreProvider';
import { Logo } from './Logo';

export function Footer() {
  const { lang, t, categories, setAccountOpen, setInfoModal } = useStore();
  const link = 'text-start text-[15px] text-white/75 hover:text-white focus-visible:outline-white';
  const heading = 'mb-1 font-semibold';

  return (
    <footer className="bg-ink text-white">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 pt-16 pb-12 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex max-w-sm flex-col items-start gap-4 lg:col-span-1">
          <Logo className="text-3xl!" />
          <p className="text-[15px] leading-relaxed text-white/75">{t.footerAbout}</p>
        </div>

        <div className="flex flex-col items-start gap-3">
          <h2 className={heading}>{t.shop}</h2>
          <Link href="/shop" className={link}>{t.allProducts}</Link>
          {categories.map((c) => (
            <Link key={c.key} href={`/shop?category=${c.key}`} className={link}>
              {lang === 'ar' ? c.nameAr : c.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col items-start gap-3">
          <h2 className={heading}>{t.help}</h2>
          <button type="button" onClick={() => setAccountOpen(true)} className={link}>{t.account}</button>
          <button type="button" onClick={() => setInfoModal('shipping')} className={link}>{t.infoShipping}</button>
          <button type="button" onClick={() => setInfoModal('returns')} className={link}>{t.infoReturns}</button>
          <button type="button" onClick={() => setInfoModal('whatsapp')} className={link}>WhatsApp</button>
        </div>

        <div className="col-span-2 flex flex-col items-start gap-3 sm:col-span-1">
          <h2 className={heading}>{t.followUs}</h2>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" dir="ltr" className={link}>
            @{INSTAGRAM_HANDLE}
          </a>
        </div>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/20 py-6 text-sm text-white/75">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} tecommerce. {t.rights}
          </span>
          <span>{t.address}</span>
        </div>
      </div>
    </footer>
  );
}
