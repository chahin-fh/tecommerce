'use client';

import { Truck } from 'lucide-react';
import { useStore } from './StoreProvider';

export function AnnouncementBar() {
  const { lang, setLang, t } = useStore();

  return (
    <div className="bg-light-primary text-light-on-primary py-2 px-4 lg:px-8">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
        <p className="font-label text-[11px] font-semibold tracking-wide flex items-center gap-2">
          <Truck className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
          <span>{t.announcement}</span>
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang('fr')}
            className={`font-label text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'fr'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-primary/80 hover:text-light-on-primary'
            }`}
          >
            FR
          </button>
          <button
            type="button"
            onClick={() => setLang('ar')}
            className={`font-label text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'ar'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-primary/80 hover:text-light-on-primary'
            }`}
          >
            AR
          </button>
        </div>
      </div>
    </div>
  );
}
