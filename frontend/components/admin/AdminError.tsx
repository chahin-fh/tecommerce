import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export function AdminError({ message, retryHref }: { message: string; retryHref: string }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col items-start gap-4 max-w-xl">
      <div className="w-11 h-11 rounded-xl bg-light-error-container text-light-on-error-container flex items-center justify-center">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <div>
        <h1 className="font-headline text-xl font-semibold text-light-on-surface">
          Impossible de charger les données
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant mt-1 break-words">
          {message}
        </p>
        <p className="font-body text-xs text-light-on-surface-variant mt-2">
          Vérifiez que le backend Medusa tourne sur le port 9000 et que les identifiants
          admin dans frontend/.env.local sont corrects.
        </p>
      </div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <Link
          href={retryHref}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Réessayer
        </Link>
        <Link
          href="/admin"
          className="px-4 py-2.5 rounded-xl border border-light-outline-variant font-label text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
        >
          Vue d&apos;ensemble
        </Link>
      </div>
    </div>
  );
}
