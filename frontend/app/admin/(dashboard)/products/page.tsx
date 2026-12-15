import { AdminError } from '@/components/admin/AdminError';
import { ProductsClient } from '@/components/admin/ProductsClient';
import { listAdminProducts, type AdminProduct } from '@/lib/admin/medusa-admin';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  let products: AdminProduct[] = [];
  let error: string | null = null;

  try {
    products = await listAdminProducts();
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erreur inconnue.';
  }

  if (error) {
    return <AdminError message={error} retryHref="/admin/products" />;
  }

  return <ProductsClient initialProducts={products} />;
}
