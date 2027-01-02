import Link from 'next/link';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/"
      dir="ltr"
      aria-label="tecommerce"
      className={`display text-xl sm:text-2xl leading-none! whitespace-nowrap ${className}`}
    >
      tecommerce<span className="text-accent">.</span>
    </Link>
  );
}
