'use client';

import React from 'react';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { GlobalDrawers } from './GlobalDrawers';
import { useStore } from './StoreProvider';

export function StoreShell({ children }: { children: React.ReactNode }) {
  const { t } = useStore();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#content"
        className="btn btn-ink fixed start-4 top-2 z-[70] -translate-y-20 focus:translate-y-0"
      >
        {t.skip}
      </a>
      <AnnouncementBar />
      <Header />
      <main id="content" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <GlobalDrawers />
    </div>
  );
}
