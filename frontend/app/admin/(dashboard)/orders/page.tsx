import { AdminError } from '@/components/admin/AdminError';
import { OrdersClient } from '@/components/admin/OrdersClient';
import { listAdminOrders, type AdminOrder } from '@/lib/admin/medusa-admin';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  let orders: AdminOrder[] = [];
  let error: string | null = null;

  try {
    orders = await listAdminOrders();
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erreur inconnue.';
  }

  if (error) {
    return <AdminError message={error} retryHref="/admin/orders" />;
  }

  return <OrdersClient initialOrders={orders} />;
}
