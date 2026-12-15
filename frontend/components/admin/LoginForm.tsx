'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, ArrowRight } from 'lucide-react';

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || 'Connexion impossible.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Le serveur ne répond pas. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-light-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="font-display text-3xl font-semibold tracking-tight text-light-primary">
            tecommerce<span className="text-accent">.</span>
          </p>
          <p className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-light-on-surface-variant mt-2">
            Espace administration
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-headline text-xl font-semibold text-light-on-surface">
              Connexion
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant mt-1">
              Entrez le mot de passe administrateur pour continuer.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-light-on-surface">
              Mot de passe
            </span>
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 font-body text-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-light-error-container text-light-on-error-container font-body text-xs font-medium"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !password}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            )}
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="text-center font-body text-xs text-light-on-surface-variant mt-6">
          <a href="/" className="hover:text-light-on-surface underline underline-offset-2">
            Retour à la boutique
          </a>
        </p>
      </div>
    </div>
  );
}
