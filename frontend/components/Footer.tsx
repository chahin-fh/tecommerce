'use client';

import Link from 'next/link';
import { useStore } from './StoreProvider';

export function Footer() {
  const { setAccountOpen, setInfoModal } = useStore();

  return (
    <footer className="bg-light-primary text-light-on-primary pt-12 pb-8 px-4 lg:px-8">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-light-on-primary/15">
        <div className="flex flex-col gap-4">
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-light-on-primary">
            tecommerce<span className="text-accent">.</span>
          </Link>
          <p className="font-body text-xs leading-relaxed text-light-on-primary-container">
            Concept store tunisien. Streetwear, cosmétiques, tech et déco livrés partout en Tunisie.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-base font-semibold text-light-on-primary">Boutique</h3>
          <Link
            href="/shop?category=streetwear"
            className="font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors"
          >
            Streetwear
          </Link>
          <Link
            href="/shop?category=cosmetiques"
            className="font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors"
          >
            Cosmétiques
          </Link>
          <Link
            href="/shop?category=electronique"
            className="font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors"
          >
            Électronique
          </Link>
          <Link
            href="/shop?category=deco"
            className="font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors"
          >
            Déco Maison
          </Link>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-base font-semibold text-light-on-primary">Aide &amp; Suivi</h3>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="text-left font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors cursor-pointer"
          >
            Suivre ma commande
          </button>
          <button
            type="button"
            onClick={() => setInfoModal('shipping')}
            className="text-left font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors cursor-pointer"
          >
            Livraison 24–48h
          </button>
          <button
            type="button"
            onClick={() => setInfoModal('returns')}
            className="text-left font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors cursor-pointer"
          >
            Retours sous 7 jours
          </button>
          <button
            type="button"
            onClick={() => setInfoModal('whatsapp')}
            className="text-left font-body text-xs text-light-on-primary-container hover:text-light-on-primary transition-colors cursor-pointer"
          >
            Support WhatsApp (+216)
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-title text-base font-semibold text-light-on-primary">Paiements acceptés</h3>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-light-primary-container font-label text-[11px] font-semibold">
              Paiement à la livraison
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-light-primary-container font-label text-[11px] font-semibold">
              Konnect
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-light-primary-container font-label text-[11px] font-semibold">
              Flouci
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-light-primary-container font-label text-[11px] font-semibold">
              Visa / Mastercard
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-xs text-light-on-primary-container">
        <span>© 2026 tecommerce Tunisie. Tous droits réservés.</span>
        <span>Les Berges du Lac 2, Tunis</span>
      </div>
    </footer>
  );
}
