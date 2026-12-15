import {
  fetchProductByHandle,
  fetchProducts,
  getProductPrice,
  type MedusaProduct,
  type MedusaVariant,
} from './medusa';
import {
  CATEGORY_DEFINITIONS,
  CATEGORY_KEYS,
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

function parseVariantSizeColor(
  variant: MedusaVariant,
  sizes: string[],
  colors: string[]
): { size: string; color: string } {
  const fromTitle = variant.title?.split(' / ').map((part) => part.trim());
  if (fromTitle && fromTitle.length >= 2) {
    return { size: fromTitle[0], color: fromTitle.slice(1).join(' / ') };
  }
  const optionValues = variant.options?.map((option) => option.value) ?? [];
  return {
    size: optionValues[0] ?? sizes[0] ?? 'Unique',
    color: optionValues[1] ?? colors[0] ?? '',
  };
}

export function mapMedusaProduct(product: MedusaProduct): Product {
  const metadata = product.metadata ?? {};
  const rawCategory = asString(metadata.category);
  const category: CategoryKey = (CATEGORY_KEYS as string[]).includes(rawCategory)
    ? (rawCategory as CategoryKey)
    : 'streetwear';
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

  const rawSizes = Array.isArray(metadata.size_options)
    ? (metadata.size_options as string[])
    : [];
  const rawColors = Array.isArray(metadata.color_options)
    ? (metadata.color_options as string[])
    : [];

  const sizes =
    rawSizes.length > 0
      ? rawSizes
      : Array.from(
          new Set(
            (product.variants ?? []).map(
              (variant) => parseVariantSizeColor(variant, rawSizes, rawColors).size
            )
          )
        );
  const colorNames =
    rawColors.length > 0
      ? rawColors
      : Array.from(
          new Set(
            (product.variants ?? []).map(
              (variant) => parseVariantSizeColor(variant, rawSizes, rawColors).color
            )
          )
        );

  const variants: ProductVariant[] = (product.variants ?? []).map((variant) => {
    const { size, color } = parseVariantSizeColor(variant, sizes, colorNames);
    const variantPrice =
      variant.prices?.find((p) => p.currency_code === 'tnd')?.amount ?? price;
    return {
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      size,
      color,
      price: variantPrice,
    };
  });

  const isNew = Boolean(metadata.is_new);
  const isFlashSale = Boolean(metadata.flash_sale);

  const galleryUrls = new Set<string>();
  if (product.thumbnail) galleryUrls.add(product.thumbnail);
  for (const image of product.images ?? []) {
    if (image.url) galleryUrls.add(image.url);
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
    image: product.thumbnail || gallery[0]?.src || '',
    gallery,
    colors: buildColors(colorNames),
    sizes,
    defaultSize: sizes.includes(defaultSizeRaw)
      ? defaultSizeRaw
      : sizes[0] ?? 'Unique',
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
}

export async function getCatalog(): Promise<Catalog> {
  try {
    const medusaProducts = await fetchProducts();
    const products = medusaProducts.map(mapMedusaProduct);
    const categories = buildCategories(products);
    return { products, categories };
  } catch (error) {
    // Keep the storefront usable when the Medusa backend is unreachable.
    console.error('Failed to load catalog from Medusa:', error);
    return { products: [], categories: buildCategories([]) };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const medusaProduct = await fetchProductByHandle(slug);
    return medusaProduct ? mapMedusaProduct(medusaProduct) : null;
  } catch (error) {
    console.error('Failed to load product from Medusa:', error);
    return null;
  }
}
