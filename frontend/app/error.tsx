'use client';

import { useEffect } from 'react';
import { Notice } from '@/components/Notice';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return <Notice kind="error" onRetry={reset} />;
}
