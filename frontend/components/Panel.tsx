'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useStore } from './StoreProvider';

interface PanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "end" and "start" follow the reading direction, "center" is a dialog. */
  side?: 'end' | 'start' | 'center';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]';

/** Drawer / dialog with scroll lock, Escape, focus trap and focus return. */
export function Panel({ open, ...rest }: PanelProps) {
  return <AnimatePresence>{open && <PanelBody key="panel" {...rest} />}</AnimatePresence>;
}

function PanelBody({
  onClose,
  title,
  side = 'end',
  children,
  footer,
}: Omit<PanelProps, 'open'>) {
  const { lang, t } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return closeRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  const centered = side === 'center';
  const toRight = (side === 'end') === (lang === 'fr');
  const hidden = centered ? { opacity: 0, y: 16 } : { x: toRight ? '100%' : '-100%' };
  const shown = centered ? { opacity: 1, y: 0 } : { x: 0 };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className={`fixed inset-0 z-50 flex bg-ink/50 ${
        centered
          ? 'items-center justify-center p-4'
          : side === 'end'
          ? 'justify-end'
          : 'justify-start'
      }`}
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        initial={hidden}
        animate={shown}
        exit={hidden}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col bg-paper outline-none ${
          centered
            ? 'w-full max-w-lg max-h-[88dvh] rounded-lg'
            : 'h-dvh w-full max-w-[440px]'
        }`}
      >
        <div className="flex items-center justify-between gap-4 ps-6 pe-4 pt-5 pb-4">
          <h2 className="display text-xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="icon-btn">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <div className="border-t border-line p-6">{footer}</div>}
      </motion.div>
    </motion.div>
  );
}
