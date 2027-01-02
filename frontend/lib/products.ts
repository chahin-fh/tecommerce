import type { StaticImageData } from 'next/image';
import { STORE_IMAGES } from './assets';

export type CategoryKey = 'streetwear' | 'cosmetiques' | 'electronique' | 'deco';

export const CATEGORY_KEYS: CategoryKey[] = [
  'streetwear',
  'cosmetiques',
  'electronique',
  'deco',
];

/** Size given to products sold in one version. Never shown to customers. */
export const ONE_SIZE = 'Unique';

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
  /** Units left, or null when Medusa does not track this variant. */
  stock: number | null;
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
  'Écru': { nameAr: 'أبيض كريمي', hex: '#EFE9DC', ringLight: true },
  'Terracotta': { nameAr: 'تيراكوتا', hex: '#FF6B35' },
  'Gris Pierre': { nameAr: 'رمادي حجري', hex: '#747878' },
  'Ambre Pur': { nameAr: 'عنبري صافي', hex: '#C98A2E' },
  'Sable Brut': { nameAr: 'رملي خام', hex: '#D6C4AA', ringLight: true },
  'Travertin Naturel': { nameAr: 'ترافرتين طبيعي', hex: '#D6C4AA', ringLight: true },
  'Sable & Ambre': { nameAr: 'رملي وعنبري', hex: '#C9A063' },
  'Formule Douce': { nameAr: 'تركيبة لطيفة', hex: '#EFE6D8', ringLight: true },
  Noir: { nameAr: 'أسود', hex: '#111111' },
  Blanc: { nameAr: 'أبيض', hex: '#FFFFFF', ringLight: true },
  Gris: { nameAr: 'رمادي', hex: '#8A8A8A' },
  Argent: { nameAr: 'فضي', hex: '#C4C7CA', ringLight: true },
  Beige: { nameAr: 'بيج', hex: '#DCCBB0', ringLight: true },
  Marron: { nameAr: 'بني', hex: '#6B4428' },
  Camel: { nameAr: 'جملي', hex: '#B98A55' },
  Rouge: { nameAr: 'أحمر', hex: '#C22A25' },
  Bordeaux: { nameAr: 'خمري', hex: '#6D1A2D' },
  Rose: { nameAr: 'وردي', hex: '#EFA6B8' },
  Orange: { nameAr: 'برتقالي', hex: '#F47B20' },
  Jaune: { nameAr: 'أصفر', hex: '#F2C230' },
  'Doré': { nameAr: 'ذهبي', hex: '#C9A24B' },
  Vert: { nameAr: 'أخضر', hex: '#2F7A4A' },
  Kaki: { nameAr: 'كاكي', hex: '#6B6B45' },
  Bleu: { nameAr: 'أزرق', hex: '#2C61B8' },
  'Bleu Marine': { nameAr: 'كحلي', hex: '#1C2A4A' },
  Violet: { nameAr: 'بنفسجي', hex: '#6B4A9C' },
  'Fini Mat': { nameAr: 'مطفأ', hex: '#E5E5E5', ringLight: true },
};

const COLOR_KEYS = new Map(
  Object.entries(COLOR_STYLES).map(([name, style]) => [normalizeSearch(name), style])
);

/** "Bleu marine foncé" has no entry of its own, so it falls back to "Bleu marine". */
function colorStyle(name: string) {
  const key = normalizeSearch(name.trim());
  const exact = COLOR_KEYS.get(key);
  if (exact) return exact;
  const prefix = Array.from(COLOR_KEYS.keys())
    .filter((known) => key.startsWith(known))
    .sort((a, b) => b.length - a.length)[0];
  const style = prefix ? COLOR_KEYS.get(prefix) : undefined;
  return style && { ...style, nameAr: name };
}

export function buildColors(names: string[]): ProductColor[] {
  return names.map((name) => {
    const style = colorStyle(name);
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

export function findVariant(
  product: Product,
  size: string,
  color: string
): ProductVariant | undefined {
  return product.variants.find((v) => v.size === size && v.color === color);
}

export function isAvailable(variant: ProductVariant | undefined): boolean {
  return Boolean(variant) && (variant!.stock === null || variant!.stock > 0);
}

export function isSoldOut(product: Product): boolean {
  return !product.variants.some(isAvailable);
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

export const GOVERNORATES_AR: Record<(typeof TUNISIA_GOVERNORATES)[number], string> = {
  Tunis: 'تونس',
  Ariana: 'أريانة',
  'Ben Arous': 'بن عروس',
  'La Manouba': 'منوبة',
  Nabeul: 'نابل',
  Zaghouan: 'زغوان',
  Bizerte: 'بنزرت',
  'Béja': 'باجة',
  Jendouba: 'جندوبة',
  'Le Kef': 'الكاف',
  Siliana: 'سليانة',
  Sousse: 'سوسة',
  Monastir: 'المنستير',
  Mahdia: 'المهدية',
  Sfax: 'صفاقس',
  Kairouan: 'القيروان',
  Kasserine: 'القصرين',
  'Sidi Bouzid': 'سيدي بوزيد',
  'Gabès': 'قابس',
  'Médenine': 'مدنين',
  Tataouine: 'تطاوين',
  Gafsa: 'قفصة',
  Tozeur: 'توزر',
  'Kébili': 'قبلي',
};

/** Express delivery only covers Greater Tunis. */
export const EXPRESS_GOVERNORATES: readonly string[] = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'La Manouba',
];

export const STANDARD_SHIPPING_FEE = 7;
export const EXPRESS_SHIPPING_FEE = 12;

/** 149 -> "149 TND", 14.9 -> "14,90 TND" */
export function formatTnd(amount: number, lang: 'fr' | 'ar' = 'fr'): string {
  const rounded = Math.round(amount * 100) / 100;
  const value = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace('.', ',');
  return `${value}\u00A0${lang === 'ar' ? 'د.ت' : 'TND'}`;
}

/** Accent/case-insensitive comparison so "serum" matches "Sérum". */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
