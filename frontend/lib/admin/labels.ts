/** Shared display helpers for the admin dashboard (safe in server and client components). */

export interface PriceLikeVariant {
  prices?: { amount: number; currency_code: string }[];
}

export function getLowestTndPrice(product: {
  variants?: PriceLikeVariant[];
}): number | null {
  const amounts =
    product.variants
      ?.flatMap((variant) => variant.prices ?? [])
      .filter((price) => price.currency_code === 'tnd')
      .map((price) => price.amount) ?? [];
  return amounts.length ? Math.min(...amounts) : null;
}

type StockedVariant = {
  manage_inventory?: boolean;
  inventory_items?: {
    inventory?: {
      location_levels?: { stocked_quantity?: number; reserved_quantity?: number }[];
    };
  }[];
};

/** Units left to sell across all variants, or null when stock is not tracked. */
export function getTotalStock(product: { variants?: StockedVariant[] }): number | null {
  const tracked = (product.variants ?? []).filter((v) => v.manage_inventory !== false);
  if (!tracked.length) return null;
  return tracked
    .flatMap((v) => v.inventory_items ?? [])
    .flatMap((item) => item.inventory?.location_levels ?? [])
    .reduce((sum, l) => sum + (l.stocked_quantity ?? 0) - (l.reserved_quantity ?? 0), 0);
}

export function productStatusLabel(status: string): string {
  switch (status) {
    case 'published':
      return 'Publié';
    case 'draft':
      return 'Brouillon';
    case 'proposed':
      return 'Proposé';
    case 'rejected':
      return 'Refusé';
    default:
      return status;
  }
}

export function orderStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'En attente';
    case 'completed':
      return 'Terminée';
    case 'canceled':
      return 'Annulée';
    case 'draft':
      return 'Brouillon';
    case 'archived':
      return 'Archivée';
    case 'requires_action':
      return 'Action requise';
    default:
      return status;
  }
}

export function paymentStatusLabel(status?: string | null): string {
  switch (status) {
    case 'not_paid':
      return 'Non payé';
    case 'awaiting':
      return 'En attente';
    case 'captured':
      return 'Encaissé';
    case 'partially_refunded':
      return 'Remboursé en partie';
    case 'refunded':
      return 'Remboursé';
    case 'canceled':
      return 'Annulé';
    case 'authorized':
      return 'Autorisé';
    default:
      return status || '—';
  }
}

export function fulfillmentStatusLabel(status?: string | null): string {
  switch (status) {
    case 'not_fulfilled':
      return 'À préparer';
    case 'partially_fulfilled':
      return 'Expédiée en partie';
    case 'fulfilled':
      return 'Expédiée';
    case 'partially_shipped':
      return 'Expédiée en partie';
    case 'shipped':
      return 'Expédiée';
    case 'partially_returned':
      return 'Retour partiel';
    case 'returned':
      return 'Retournée';
    case 'canceled':
      return 'Annulée';
    default:
      return status || '—';
  }
}

export function formatAdminDate(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Tunis',
  });
}

export function shortOrderId(order: { display_id?: number; id: string }): string {
  return order.display_id ? `#${order.display_id}` : `#${order.id.slice(-6)}`;
}
