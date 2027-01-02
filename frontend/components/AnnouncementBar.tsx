'use client';

import { useStore } from './StoreProvider';

export function AnnouncementBar() {
  const { lang, setLang, t } = useStore();

  return (
    <div className="bg-ink text-white">
      <div className="wrap flex min-h-10 items-center justify-between gap-4 py-1">
        <p className="text-[13px] font-medium leading-snug">{t.announcement}</p>
        <div className="flex shrink-0 text-[13px] font-semibold">
          {(
            [
              ['fr', 'FR', 'Français'],
              ['ar', 'ع', 'العربية'],
            ] as const
          ).map(([code, label, name]) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              aria-label={name}
              className={`min-h-8 min-w-9 rounded-full px-2 focus-visible:outline-white ${
                lang === code ? 'bg-white text-ink' : 'text-white/75 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
