import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/lib/admin/auth';
import { updateAdminProduct, type ProductUpdateInput } from '@/lib/admin/medusa-admin';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { id } = await params;

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const input: ProductUpdateInput = {};

  if (raw.status === 'published' || raw.status === 'draft') {
    input.status = raw.status;
  }

  if (raw.price !== undefined) {
    const price = Number(raw.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: 'Prix invalide.' }, { status: 400 });
    }
    input.price = price;
  }

  if (raw.stockCount !== undefined) {
    const stock = Number(raw.stockCount);
    if (!Number.isFinite(stock) || stock < 0) {
      return NextResponse.json({ error: 'Stock invalide.' }, { status: 400 });
    }
    input.stockCount = Math.floor(stock);
  }

  if (raw.originalPrice !== undefined) {
    if (raw.originalPrice === null || raw.originalPrice === '') {
      input.originalPrice = null;
    } else {
      const original = Number(raw.originalPrice);
      if (!Number.isFinite(original) || original < 0) {
        return NextResponse.json(
          { error: "L'ancien prix est invalide." },
          { status: 400 }
        );
      }
      input.originalPrice = original;
    }
  }

  for (const key of ['isNew', 'isBestSeller', 'isFlashSale'] as const) {
    if (typeof raw[key] === 'boolean') {
      input[key] = raw[key] as boolean;
    }
  }

  try {
    const product = await updateAdminProduct(id, input);
    // Refresh storefront pages so product changes show up quickly.
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/product/${product.handle}`);
    revalidatePath('/admin/products');
    revalidatePath('/admin');
    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Impossible de modifier le produit.',
      },
      { status: 502 }
    );
  }
}
