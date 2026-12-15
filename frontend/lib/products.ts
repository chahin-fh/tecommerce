import type { StaticImageData } from 'next/image';
import { STORE_IMAGES } from './assets';

export type CategoryKey = 'streetwear' | 'cosmetiques' | 'electronique' | 'deco';

export const CATEGORY_KEYS: CategoryKey[] = [
  'streetwear',
  'cosmetiques',
  'electronique',
  'deco',
];

export interface ProductColor {
  name: string;
  nameAr: string;
  hex: string;
  ringLight?: boolean;
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string | null;
  size: string;
  color: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  category: CategoryKey;
  categoryLabel: string;
  categoryLabelAr: string;
  price: number;
  originalPrice?: number;
  badge?: {
    text: string;
    textAr: string;
    variant: 'discount' | 'new' | 'warning';
  };
  image: string;
  gallery: { src: string; alt: string }[];
  colors: ProductColor[];
  sizes: string[];
  defaultSize: string;
  stockCount: number;
  rating: number;
  reviewCount: number;
  description: string;
  specs: string;
  reviewNote: string;
  isBestSeller: boolean;
  isNew: boolean;
  isFlashSale: boolean;
  popularity: number;
  variants: ProductVariant[];
}

export interface CategoryInfo {
  key: CategoryKey;
  name: string;
  nameAr: string;
  subtitle: string;
  subtitleAr: string;
  countLabel: string;
  countLabelAr: string;
  image: StaticImageData;
}

interface CategoryDefinition {
  key: CategoryKey;
  name: string;
  nameAr: string;
  subtitle: string;
  subtitleAr: string;
  image: StaticImageData;
}

export const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    key: 'streetwear',
    name: 'Streetwear',
    nameAr: 'ملابس الشارع',
    subtitle: 'Hoodies, Tees, Sneakers',
    subtitleAr: 'هوديز، تيشيرتات، أحذية',
    image: STORE_IMAGES.heroEditorial,
  },
  {
    key: 'cosmetiques',
    name: 'Cosmétiques',
    nameAr: 'مستحضرات التجميل',
    subtitle: 'Sérums, Soins, Parfums',
    subtitleAr: 'سيروم، عناية، عطور',
    image: STORE_IMAGES.prodSerum,
  },
  {
    key: 'electronique',
    name: 'Électronique',
    nameAr: 'إلكترونيات',
    subtitle: 'Audio, Chargeurs, Tech',
    subtitleAr: 'صوتيات، شواحن، تقنية',
    image: STORE_IMAGES.prodHeadphones,
  },
  {
    key: 'deco',
    name: 'Déco Maison',
    nameAr: 'ديكور المنزل',
    subtitle: 'Céramique, Bougies, Objets',
    subtitleAr: 'خزف، شموع، تحف',
    image: STORE_IMAGES.prodVase,
  },
];

export function buildCategories(products: Product[]): CategoryInfo[] {
  return CATEGORY_DEFINITIONS.map((category) => {
    const count = products.filter((p) => p.category === category.key).length;
    return {
      ...category,
      countLabel: `${count} article${count > 1 ? 's' : ''}`,
      countLabelAr: `${count} منتج`,
    };
  });
}

export function getCategoryCountLabel(count: number, lang: 'fr' | 'ar'): string {
  if (lang === 'ar') return `${count} منتج`;
  return `${count} article${count > 1 ? 's' : ''}`;
}

const COLOR_STYLES: Record<
  string,
  { nameAr: string; hex: string; ringLight?: boolean }
> = {
  'Noir Charbon': { nameAr: 'أسود فحمي', hex: '#111111' },
  'Écru': { nameAr: 'أبيض كريمي', hex: '#F3F3F3', ringLight: true },
  'Terracotta': { nameAr: 'تيراكوتا', hex: '#FF6B35' },
  'Gris Pierre': { nameAr: 'رمادي حجري', hex: '#747878' },
  'Ambre Pur': { nameAr: 'عنبري صافي', hex: '#C98A2E' },
  'Sable Brut': { nameAr: 'رملي خام', hex: '#D6C4AA', ringLight: true },
  'Travertin Naturel': { nameAr: 'ترافرتين طبيعي', hex: '#D6C4AA', ringLight: true },
  'Fini Mat': { nameAr: 'مطفأ', hex: '#E5E5E5', ringLight: true },
};

export function buildColors(names: string[]): ProductColor[] {
  return names.map((name) => {
    const style = COLOR_STYLES[name];
    return {
      name,
      nameAr: style?.nameAr ?? name,
      hex: style?.hex ?? '#B0B0B0',
      ringLight: style?.ringLight,
    };
  });
}

export function buildBadge(input: {
  price: number;
  originalPrice?: number;
  isNew: boolean;
  isFlashSale: boolean;
}): Product['badge'] {
  if (input.originalPrice && input.originalPrice > input.price) {
    const discount = Math.round(
      ((input.originalPrice - input.price) / input.originalPrice) * 100
    );
    if (discount > 0) {
      return {
        text: `-${discount}%`,
        textAr: `-${discount}%`,
        variant: 'discount',
      };
    }
  }
  if (input.isNew) {
    return { text: 'Nouveau', textAr: 'جديد', variant: 'new' };
  }
  if (input.isFlashSale) {
    return { text: 'Vente Flash', textAr: 'بيع سريع', variant: 'warning' };
  }
  return undefined;
}

export function findVariantId(
  product: Product,
  size: string,
  color: string
): string | undefined {
  return (
    product.variants.find((v) => v.size === size && v.color === color)?.id ??
    product.variants.find((v) => v.size === size)?.id ??
    product.variants[0]?.id
  );
}

export const TUNISIA_GOVERNORATES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'La Manouba',
  'Nabeul',
  'Zaghouan',
  'Bizerte',
  'Béja',
  'Jendouba',
  'Le Kef',
  'Siliana',
  'Sousse',
  'Monastir',
  'Mahdia',
  'Sfax',
  'Kairouan',
  'Kasserine',
  'Sidi Bouzid',
  'Gabès',
  'Médenine',
  'Tataouine',
  'Gafsa',
  'Tozeur',
  'Kébili',
] as const;

export const STANDARD_SHIPPING_FEE = 7;

export function formatTnd(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} TND`;
}

/** Accent/case-insensitive comparison so "serum" matches "Sérum". */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
