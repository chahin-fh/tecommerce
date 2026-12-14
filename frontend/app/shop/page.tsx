import { Suspense } from 'react';
import { ShopClient } from '@/components/ShopClient';

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center font-body text-sm text-light-on-surface-variant">
          Chargement du catalogue...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
