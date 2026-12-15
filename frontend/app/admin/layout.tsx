import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Administration — tecommerce',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-light-background text-light-on-surface">{children}</div>;
}
