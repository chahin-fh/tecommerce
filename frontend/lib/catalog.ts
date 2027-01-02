import { cache } from 'react';
import {
  fetchProductByHandle,
  fetchProducts,
  getProductPrice,
  localImage,
  type MedusaProduct,
  type MedusaVariant,
} from './medusa';
import {
  CATEGORY_DEFINITIONS,
  CATEGORY_KEYS,
  ONE_SIZE,
  buildBadge,
  buildCategories,
  buildColors,
  type CategoryInfo,
  type CategoryKey,
  type Product,
  type ProductVariant,
} from './products';

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

const SIZE_OPTION = /taille|pointure|size|format|volume|contenance|مقاس/i;
const COLOR_OPTION = /couleur|colou?r|teinte|لون/i;
/** Medusa's placeholder when a product has no real options. */
const DEFAULT_OPTION = /^default /i;

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

/** Reads size and color from the product options, whatever their order. */
function parseVariantSizeColor(variant: MedusaVariant): { size: string; color: string } {
  const options = (variant.options ?? []).filter((o) => !DEFAULT_OPTION.test(o.value));
  const color = options.find((o) => COLOR_OPTION.test(o.option?.title ?? ''));
  const size = options.find((o) => SIZE_OPTION.test(o.option?.title ?? ''));
  // Any other option ("Parfum", "Modèle"...) is offered where sizes normally are.
  const others = options.filter((o) => o !== color && o !== size);
  const sizeLabel = [size, ...others].flatMap((o) => (o ? [o.value] : [])).join(' / ');
  return { size: sizeLabel || ONE_SIZE, color: color?.value ?? '' };
}

/** Distinct values, following a preferred order when the product defines one. */
function orderedValues(values: string[], preferred: unknown): string[] {
  const unique = Array.from(new Set(values.filter(Boolean)));
  if (!Array.isArray(preferred)) return unique;
  const rank = (value: string) => {
    const index = preferred.indexOf(value);
    return index < 0 ? preferred.length : index;
  };
  return unique.sort((x, y) => rank(x) - rank(y));
}

export function mapMedusaProduct(product: MedusaProduct): Product {
  const metadata = product.metadata ?? {};
  // The category chosen in Medusa wins over the old metadata value.
  const category: CategoryKey =
    [...(product.categories ?? []).map((c) => c.handle), asString(metadata.category)]
      .map((handle) => CATEGORY_KEYS.find((key) => key === handle))
      .find((key) => key !== undefined) ?? 'streetwear';
  const categoryDef =
    CATEGORY_DEFINITIONS.find((c) => c.key === category) ?? CATEGORY_DEFINITIONS[0];

  const price = getProductPrice(product) ?? 0;
  const originalRaw = metadata.original_price;
  const originalPrice =
    typeof originalRaw === 'number' && originalRaw > price
      ? originalRaw
      : typeof originalRaw === 'string' && Number(originalRaw) > price
      ? Number(originalRaw)
      : undefined;

  const parsed = (product.variants ?? []).map(parseVariantSizeColor);
  const sizes = orderedValues(parsed.map((v) => v.size), metadata.size_options ?? SIZE_ORDER);
  const colorNames = orderedValues(parsed.map((v) => v.color), metadata.color_options);

  const variants: ProductVariant[] = (product.variants ?? []).map((variant, index) => {
    const { size, color } = parsed[index];
    const variantPrice =
      variant.prices?.find((p) => p.currency_code === 'tnd')?.amount ??
      variant.prices?.[0]?.amount ??
      price;
    return {
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      size,
      color,
      price: variantPrice,
      stock: variant.manage_inventory === false ? null : variant.inventory_quantity ?? null,
    };
  });

  const isNew = Boolean(metadata.is_new);
  const isFlashSale = Boolean(metadata.flash_sale);

  const galleryUrls = new Set<string>();
  if (product.thumbnail) galleryUrls.add(localImage(product.thumbnail));
  for (const image of product.images ?? []) {
    // The seed attaches the streetwear lookbook photo to every product. Only show
    // it where the model actually wears the item.
    if (image.url?.includes('hero_editorial') && category !== 'streetwear') continue;
    if (image.url) galleryUrls.add(localImage(image.url));
  }
  const gallery =
    galleryUrls.size > 0
      ? Array.from(galleryUrls).map((url) => ({
          src: url,
          alt: product.title,
        }))
      : [];

  const defaultSizeRaw = asString(metadata.default_size);

  return {
    id: product.id,
    slug: product.handle,
    name: product.title,
    nameAr: product.subtitle || asString(metadata.title_ar) || product.title,
    category,
    categoryLabel: categoryDef.name,
    categoryLabelAr: categoryDef.nameAr,
    price,
    originalPrice,
    badge: buildBadge({ price, originalPrice, isNew, isFlashSale }),
    image: gallery[0]?.src || '',
    gallery,
    colors: buildColors(colorNames),
    sizes,
    defaultSize: sizes.includes(defaultSizeRaw)
      ? defaultSizeRaw
      : sizes[0] ?? ONE_SIZE,
    stockCount: asNumber(metadata.stock_count, 0),
    rating: asNumber(metadata.rating, 0),
    reviewCount: asNumber(metadata.review_count, 0),
    description: product.description ?? '',
    specs: asString(metadata.specs),
    reviewNote: asString(metadata.review_note),
    isBestSeller: Boolean(metadata.best_seller),
    isNew,
    isFlashSale,
    popularity: asNumber(metadata.popularity, 0),
    variants,
  };
}

export interface Catalog {
  products: Product[];
  categories: CategoryInfo[];
  /** False when Medusa could not be reached, as opposed to an empty store. */
  online: boolean;
}

export async function getCatalog(): Promise<Catalog> {
  try {
    const medusaProducts = await fetchProducts();
    const products = medusaProducts.map(mapMedusaProduct);
    const categories = buildCategories(products);
    return { products, categories, online: true };
  } catch (error) {
    // Keep the storefront usable when the Medusa backend is unreachable.
    console.error('Failed to load catalog from Medusa:', error);
    return { products: [], categories: buildCategories([]), online: false };
  }
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  try {
    const medusaProduct = await fetchProductByHandle(slug);
    return medusaProduct ? mapMedusaProduct(medusaProduct) : null;
  } catch (error) {
    console.error('Failed to load product from Medusa:', error);
    return null;
  }
});
