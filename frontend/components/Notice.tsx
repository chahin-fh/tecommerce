'use client';

import Link from 'next/link';
import { useStore } from './StoreProvider';
import { StoreShell } from './StoreShell';

/** Full-page message for 404 and unexpected errors. */
export function Notice({ kind, onRetry }: { kind: 'notFound' | 'error'; onRetry?: () => void }) {
  const { t } = useStore();
  return (
    <StoreShell>
      <div className="wrap flex flex-1 flex-col items-start justify-center gap-4 py-24 lg:py-36">
        <h1 className="display max-w-[16ch] text-4xl lg:text-6xl">
          {kind === 'notFound' ? t.notFoundTitle : t.errorTitle}
        </h1>
        <p className="max-w-[50ch] text-lg text-mute">
          {kind === 'notFound' ? t.notFoundSub : t.errorSub}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn btn-ink">{t.retry}</button>
          )}
          <Link href="/shop" className={`btn ${onRetry ? 'btn-line' : 'btn-ink'}`}>{t.explore}</Link>
        </div>
      </div>
    </StoreShell>
  );
}
