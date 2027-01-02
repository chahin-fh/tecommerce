/** Store-wide settings. Contact details can be overridden in .env.local. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/$/, '');

/** International format, digits only (wa.me requirement). */
export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '21655480200'
).replace(/\D/g, '');

export const INSTAGRAM_HANDLE = 'tecommerce.tn';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

/** Must match FREE_SHIPPING_THRESHOLD in backend/src/scripts/catalog.ts. */
export const FREE_SHIPPING_THRESHOLD = 150;

/** Orders placed before this hour (Tunis time) leave the same day. */
export const DISPATCH_CUTOFF_HOUR = 15;

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatWhatsappNumber(): string {
  return WHATSAPP_NUMBER.replace(/^(216)(\d{2})(\d{3})(\d{3})$/, '+$1 $2 $3 $4');
}
