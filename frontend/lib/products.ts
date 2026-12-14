import type { StaticImageData } from 'next/image';
import { STORE_IMAGES } from './assets';

export type CategoryKey = 'streetwear' | 'cosmetiques' | 'electronique' | 'deco';

export interface ProductColor {
  name: string;
  nameAr: string;
  hex: string;
  ringLight?: boolean;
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
  image: StaticImageData;
  gallery: { src: StaticImageData; alt: string }[];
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

export const CATEGORIES: CategoryInfo[] = [
  {
    key: 'streetwear',
    name: 'Streetwear',
    nameAr: 'ملابس الشارع',
    subtitle: 'Hoodies, Tees, Sneakers',
    subtitleAr: 'هوديز، تيشيرتات، أحذية',
    countLabel: '48 articles',
    countLabelAr: '48 منتج',
    image: STORE_IMAGES.heroEditorial,
  },
  {
    key: 'cosmetiques',
    name: 'Cosmétiques',
    nameAr: 'مستحضرات التجميل',
    subtitle: 'Sérums, Soins, Parfums',
    subtitleAr: 'سيروم، عناية، عطور',
    countLabel: '34 articles',
    countLabelAr: '34 منتج',
    image: STORE_IMAGES.prodSerum,
  },
  {
    key: 'electronique',
    name: 'Électronique',
    nameAr: 'إلكترونيات',
    subtitle: 'Audio, Chargeurs, Tech',
    subtitleAr: 'صوتيات، شواحن، تقنية',
    countLabel: '29 articles',
    countLabelAr: '29 منتج',
    image: STORE_IMAGES.prodHeadphones,
  },
  {
    key: 'deco',
    name: 'Déco Maison',
    nameAr: 'ديكور المنزل',
    subtitle: 'Céramique, Bougies, Objets',
    subtitleAr: 'خزف، شموع، تحف',
    countLabel: '22 articles',
    countLabelAr: '22 منتج',
    image: STORE_IMAGES.prodVase,
  },
];

const COLOR_NOIR: ProductColor = { name: 'Noir Charbon', nameAr: 'أسود فحمي', hex: '#111111' };
const COLOR_ECRU: ProductColor = { name: 'Écru', nameAr: 'أبيض كريمي', hex: '#F3F3F3', ringLight: true };
const COLOR_TERRACOTTA: ProductColor = { name: 'Terracotta', nameAr: 'تيراكوتا', hex: '#FF6B35' };
const COLOR_GRIS: ProductColor = { name: 'Gris Pierre', nameAr: 'رمادي حجري', hex: '#747878' };

export const PRODUCTS: Product[] = [
  {
    id: 'prod-hoodie-480',
    slug: 'hoodie-heavyweight-480g',
    name: 'Hoodie Heavyweight 480g',
    nameAr: 'هودي قطن ثقيل 480 غ',
    category: 'streetwear',
    categoryLabel: 'Streetwear',
    categoryLabelAr: 'ملابس الشارع',
    price: 149,
    originalPrice: 189,
    badge: { text: '-20%', textAr: '-20%', variant: 'discount' },
    image: STORE_IMAGES.prodHoodie,
    gallery: [
      { src: STORE_IMAGES.prodHoodie, alt: 'Hoodie Heavyweight 480g — Vue face' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Hoodie Heavyweight 480g — Vue portée' },
      { src: STORE_IMAGES.prodSneakers, alt: 'Hoodie Heavyweight 480g — Look complet' },
      { src: STORE_IMAGES.prodHeadphones, alt: 'Hoodie Heavyweight 480g — Ensemble urbain' },
    ],
    colors: [COLOR_NOIR, COLOR_ECRU, COLOR_TERRACOTTA],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    stockCount: 4,
    rating: 4.9,
    reviewCount: 128,
    description:
      'Confectionné en coton peigné 480 GSM ultra-épais avec coupe boxy moderne, capuche doublée sans cordon et finitions côtelées haute tenue.',
    specs: "100% coton biologique 480 g/m². Lavage en machine à 30°C sur l'envers. Conçu et expédié depuis notre studio de Tunis.",
    reviewNote: '98% des clients recommandent de prendre votre taille habituelle.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: true,
    popularity: 99,
  },
  {
    id: 'prod-casque-anc',
    slug: 'casque-studio-anc-pro',
    name: 'Casque Studio ANC Pro',
    nameAr: 'سماعات ستوديو ANC برو',
    category: 'electronique',
    categoryLabel: 'Électronique',
    categoryLabelAr: 'إلكترونيات',
    price: 329,
    badge: { text: 'Nouveau', textAr: 'جديد', variant: 'new' },
    image: STORE_IMAGES.prodHeadphones,
    gallery: [
      { src: STORE_IMAGES.prodHeadphones, alt: 'Casque Studio ANC Pro — Vue 3/4' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Casque Studio ANC Pro — Lifestyle Tunis' },
      { src: STORE_IMAGES.prodHoodie, alt: 'Casque Studio ANC Pro — Pack urbain' },
      { src: STORE_IMAGES.prodVase, alt: 'Casque Studio ANC Pro — Studio' },
    ],
    colors: [COLOR_NOIR, COLOR_GRIS],
    sizes: ['Unique'],
    defaultSize: 'Unique',
    stockCount: 9,
    rating: 4.9,
    reviewCount: 84,
    description:
      "Réduction active du bruit hybride jusqu'à -42 dB, transducteurs dynamiques 40 mm et 55 heures d'autonomie pour vos déplacements et sessions studio.",
    specs: 'Bluetooth 5.4 multipoint, USB-C charge rapide (10 min = 5h), coussinets mémoire de forme. Garantie tecommerce 12 mois.',
    reviewNote: '96% des utilisateurs saluent le confort longue durée et la clarté des basses.',
    isBestSeller: true,
    isNew: true,
    isFlashSale: true,
    popularity: 95,
  },
  {
    id: 'prod-serum-vitc',
    slug: 'serum-eclat-vitamine-c-15',
    name: 'Sérum Éclat Vitamine C 15%',
    nameAr: 'سيروم الإشراقة فيتامين C 15%',
    category: 'cosmetiques',
    categoryLabel: 'Cosmétiques',
    categoryLabelAr: 'مستحضرات التجميل',
    price: 79,
    originalPrice: 95,
    badge: { text: 'Stock faible', textAr: 'كمية محدودة', variant: 'warning' },
    image: STORE_IMAGES.prodSerum,
    gallery: [
      { src: STORE_IMAGES.prodSerum, alt: 'Sérum Éclat Vitamine C 15% — Flacon 30 ml' },
      { src: STORE_IMAGES.prodVase, alt: 'Sérum Éclat Vitamine C 15% — Rituel matin' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Sérum Éclat Vitamine C 15% — Lifestyle' },
      { src: STORE_IMAGES.prodSerum, alt: 'Sérum Éclat Vitamine C 15% — Texture' },
    ],
    colors: [{ name: 'Ambre Pur', nameAr: 'عنبر نقي', hex: '#D97706' }],
    sizes: ['30 ml', '50 ml'],
    defaultSize: '30 ml',
    stockCount: 3,
    rating: 4.8,
    reviewCount: 156,
    description:
      "Formule stabilisée à 15% d'acide L-ascorbique pur enrichie en acide férulique et vitamine E pour unifier le teint et protéger du stress oxydatif.",
    specs: 'Flacon verre ambré anti-UV 30 ml. Sans parfum synthétique, testé dermatologiquement. Appliquer 3 gouttes chaque matin.',
    reviewNote: 'Éclat visible constaté dès 14 jours par 94% de nos clientes à Tunis et Sousse.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: false,
    popularity: 97,
  },
  {
    id: 'prod-vase-sable',
    slug: 'vase-ceramique-mat-sable',
    name: 'Vase Céramique Mat Sable',
    nameAr: 'مزهرية خزف رملي غير لامع',
    category: 'deco',
    categoryLabel: 'Déco Maison',
    categoryLabelAr: 'ديكور المنزل',
    price: 115,
    originalPrice: 135,
    badge: { text: '-15%', textAr: '-15%', variant: 'discount' },
    image: STORE_IMAGES.prodVase,
    gallery: [
      { src: STORE_IMAGES.prodVase, alt: 'Vase Céramique Mat Sable — Vue principale' },
      { src: STORE_IMAGES.prodSerum, alt: 'Vase Céramique Mat Sable — Ambiance minérale' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Vase Céramique Mat Sable — Intérieur' },
      { src: STORE_IMAGES.prodVase, alt: 'Vase Céramique Mat Sable — Détail texture' },
    ],
    colors: [
      { name: 'Sable Brut', nameAr: 'رملي طبيعي', hex: '#D6C4AA', ringLight: true },
      COLOR_ECRU,
    ],
    sizes: ['24 cm', '32 cm'],
    defaultSize: '24 cm',
    stockCount: 6,
    rating: 4.9,
    reviewCount: 62,
    description:
      'Façonné à la main à Nabeul en grès chamotté haute température. Sa silhouette organique asymétrique sublime branches sèches et bouquets minimalistes.',
    specs: 'Hauteur 24 cm, diamètre 14 cm. Intérieur émaillé étanche pour fleurs fraîches. Emballage renforcé anti-choc.',
    reviewNote: 'Chaque pièce porte la signature artisanale subtile du modelage manuel.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: false,
    popularity: 88,
  },
  {
    id: 'prod-sneakers-minimal',
    slug: 'sneakers-cuir-minimal',
    name: 'Sneakers Cuir Minimal',
    nameAr: 'حذاء رياضي جلد مينيمال',
    category: 'streetwear',
    categoryLabel: 'Streetwear',
    categoryLabelAr: 'ملابس الشارع',
    price: 249,
    badge: { text: 'Nouveau', textAr: 'جديد', variant: 'new' },
    image: STORE_IMAGES.prodSneakers,
    gallery: [
      { src: STORE_IMAGES.prodSneakers, alt: 'Sneakers Cuir Minimal — Profil' },
      { src: STORE_IMAGES.prodHoodie, alt: 'Sneakers Cuir Minimal — Association Hoodie' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Sneakers Cuir Minimal — Porté' },
      { src: STORE_IMAGES.prodSneakers, alt: 'Sneakers Cuir Minimal — Semelle' },
    ],
    colors: [COLOR_ECRU, COLOR_NOIR, COLOR_GRIS],
    sizes: ['40', '41', '42', '43', '44'],
    defaultSize: '42',
    stockCount: 7,
    rating: 4.8,
    reviewCount: 49,
    description:
      'Cuir pleine fleur italien et empiècements en suède anthracite montés sur une semelle Margom cousue latéralement pour une durabilité exemplaire.',
    specs: 'Doublure cuir respirant, semelle intérieure amovible, lacets cirés ton sur ton. Livrées avec pochon en coton.',
    reviewNote: 'Chausse normalement. Prenez votre pointure habituelle.',
    isBestSeller: false,
    isNew: true,
    isFlashSale: false,
    popularity: 91,
  },
  {
    id: 'prod-enceinte-pulse',
    slug: 'enceinte-nomade-pulse',
    name: 'Enceinte Nomade Pulse',
    nameAr: 'مكبر صوت محمول بالس',
    category: 'electronique',
    categoryLabel: 'Électronique',
    categoryLabelAr: 'إلكترونيات',
    price: 179,
    badge: { text: 'Nouveau', textAr: 'جديد', variant: 'new' },
    image: STORE_IMAGES.prodHeadphones,
    gallery: [
      { src: STORE_IMAGES.prodHeadphones, alt: 'Enceinte Nomade Pulse — Studio' },
      { src: STORE_IMAGES.heroEditorial, alt: 'Enceinte Nomade Pulse — En déplacement' },
      { src: STORE_IMAGES.prodVase, alt: 'Enceinte Nomade Pulse — Intérieur' },
      { src: STORE_IMAGES.prodHoodie, alt: 'Enceinte Nomade Pulse — Pack' },
    ],
    colors: [COLOR_NOIR, COLOR_TERRACOTTA],
    sizes: ['Compact'],
    defaultSize: 'Compact',
    stockCount: 11,
    rating: 4.7,
    reviewCount: 37,
    description:
      "Son 360° puissant dans un châssis aluminium anodisé étanche IP67. Parfaite pour vos terrasses à La Marsa ou vos escapades week-end.",
    specs: '20W RMS, autonomie 18h, couplage stéréo TWS, port USB-C. Poids 490 g.',
    reviewNote: 'Excellente tenue des basses même en extérieur.',
    isBestSeller: false,
    isNew: true,
    isFlashSale: true,
    popularity: 85,
  },
  {
    id: 'prod-routine-hydratation',
    slug: 'routine-hydratation-pure',
    name: 'Routine Hydratation Pure',
    nameAr: 'روتين الترطيب النقي',
    category: 'cosmetiques',
    categoryLabel: 'Cosmétiques',
    categoryLabelAr: 'مستحضرات التجميل',
    price: 135,
    image: STORE_IMAGES.prodSerum,
    gallery: [
      { src: STORE_IMAGES.prodSerum, alt: 'Routine Hydratation Pure' },
      { src: STORE_IMAGES.prodVase, alt: 'Routine Hydratation Pure — Salle de bain' },
    ],
    colors: [{ name: 'Formule Douce', nameAr: 'تركيبة لطيفة', hex: '#F3F3F3', ringLight: true }],
    sizes: ['Coffret 3 soins'],
    defaultSize: 'Coffret 3 soins',
    stockCount: 8,
    rating: 4.9,
    reviewCount: 73,
    description:
      'Trio essentiel nettoyant doux pH 5.5, sérum acide hyaluronique triple poids moléculaire et crème barrière céramides.',
    specs: 'Convient aux peaux sensibles et mixtes. Sans alcool desséchant ni silicones.',
    reviewNote: 'Le coffret soin le plus offert cette saison.',
    isBestSeller: false,
    isNew: true,
    isFlashSale: false,
    popularity: 83,
  },
  {
    id: 'prod-duo-bougie-vase',
    slug: 'duo-bougie-vase-ambre',
    name: 'Duo Bougie & Vase Ambre',
    nameAr: 'ثنائي شمعة ومزهرية العنبر',
    category: 'deco',
    categoryLabel: 'Déco Maison',
    categoryLabelAr: 'ديكور المنزل',
    price: 159,
    image: STORE_IMAGES.prodVase,
    gallery: [
      { src: STORE_IMAGES.prodVase, alt: 'Duo Bougie & Vase Ambre' },
      { src: STORE_IMAGES.prodSerum, alt: 'Duo Bougie & Vase Ambre — Lumière chaude' },
    ],
    colors: [
      { name: 'Sable & Ambre', nameAr: 'رملي وعنبر', hex: '#D6C4AA', ringLight: true },
      COLOR_NOIR,
    ],
    sizes: ['Coffret Duo'],
    defaultSize: 'Coffret Duo',
    stockCount: 5,
    rating: 4.9,
    reviewCount: 41,
    description:
      'Association harmonieuse de notre vase sculptural en grès sable et une bougie cire de soja parfumée fleur de figuier & cèdre blanc.',
    specs: 'Bougie 220 g (45h de combustion), mèche coton bio. Vase hauteur 20 cm.',
    reviewNote: 'Idéal en cadeau de pendaison de crémaillère.',
    isBestSeller: false,
    isNew: true,
    isFlashSale: false,
    popularity: 80,
  },
  {
    id: 'prod-tshirt-boxy',
    slug: 'tshirt-boxy-280g-charbon',
    name: 'T-Shirt Boxy 280g Charbon',
    nameAr: 'تيشيرت بوكسي 280 غ فحمي',
    category: 'streetwear',
    categoryLabel: 'Streetwear',
    categoryLabelAr: 'ملابس الشارع',
    price: 75,
    originalPrice: 95,
    badge: { text: '-20%', textAr: '-20%', variant: 'discount' },
    image: STORE_IMAGES.prodHoodie,
    gallery: [
      { src: STORE_IMAGES.prodHoodie, alt: 'T-Shirt Boxy 280g Charbon' },
      { src: STORE_IMAGES.heroEditorial, alt: 'T-Shirt Boxy 280g — Coupe' },
    ],
    colors: [COLOR_NOIR, COLOR_ECRU, COLOR_GRIS],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    stockCount: 14,
    rating: 4.8,
    reviewCount: 92,
    description:
      'Jersey lourd 280 GSM à col rond épais qui ne se détend pas. Tombé structuré inspiré des basiques japonais.',
    specs: '100% coton peigné prérétréci. Coutures renforcées aux épaules.',
    reviewNote: 'Coupe ample volontaire ; prenez une taille en dessous pour un rendu ajusté.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: true,
    popularity: 90,
  },
  {
    id: 'prod-pack-audio-lifestyle',
    slug: 'pack-audio-lifestyle-edition-limitee',
    name: 'Pack Audio & Lifestyle Édition Limitée',
    nameAr: 'باقة الصوت ونمط الحياة إصدار محدود',
    category: 'electronique',
    categoryLabel: 'Électronique',
    categoryLabelAr: 'إلكترونيات',
    price: 389,
    originalPrice: 549,
    badge: { text: '-30%', textAr: '-30%', variant: 'discount' },
    image: STORE_IMAGES.prodHeadphones,
    gallery: [
      { src: STORE_IMAGES.prodHeadphones, alt: 'Pack Audio & Lifestyle' },
      { src: STORE_IMAGES.prodHoodie, alt: 'Pack Audio & Lifestyle — Inclus' },
    ],
    colors: [COLOR_NOIR],
    sizes: ['M', 'L', 'XL'],
    defaultSize: 'L',
    stockCount: 3,
    rating: 5.0,
    reviewCount: 29,
    description:
      'Coffret Vente Flash réunissant le Casque Studio ANC Pro et notre Hoodie Heavyweight 480g à tarif préférentiel exclusif.',
    specs: 'Garantie 12 mois sur le casque. Échange taille hoodie gratuit sous 7 jours.',
    reviewNote: 'Stock strictement limité à 20 packs pour le Drop Hiver.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: true,
    popularity: 94,
  },
  {
    id: 'prod-creme-solaire-invisible',
    slug: 'fluide-solaire-invisible-spf50',
    name: 'Fluide Solaire Invisible SPF50+',
    nameAr: 'واقي شمس شفاف SPF50+',
    category: 'cosmetiques',
    categoryLabel: 'Cosmétiques',
    categoryLabelAr: 'مستحضرات التجميل',
    price: 68,
    image: STORE_IMAGES.prodSerum,
    gallery: [{ src: STORE_IMAGES.prodSerum, alt: 'Fluide Solaire Invisible SPF50+' }],
    colors: [{ name: 'Fini Mat', nameAr: 'لمسة مطفية', hex: '#F3F3F3', ringLight: true }],
    sizes: ['50 ml'],
    defaultSize: '50 ml',
    stockCount: 19,
    rating: 4.8,
    reviewCount: 112,
    description:
      'Protection UVA/UVB très haute tolérance sans trace blanche ni film gras, formulée pour le soleil méditerranéen.',
    specs: '50 ml, résistant à la transpiration, non comédogène, enrichi en niacinamide.',
    reviewNote: 'Zéro brillance sous le maquillage ou après application du sérum.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: false,
    popularity: 86,
  },
  {
    id: 'prod-lampe-travertin',
    slug: 'lampe-table-travertin-lin',
    name: 'Lampe de Table Travertin & Lin',
    nameAr: 'مصباح طاولة من الترافرتين والكتان',
    category: 'deco',
    categoryLabel: 'Déco Maison',
    categoryLabelAr: 'ديكور المنزل',
    price: 215,
    image: STORE_IMAGES.prodVase,
    gallery: [{ src: STORE_IMAGES.prodVase, alt: 'Lampe de Table Travertin & Lin' }],
    colors: [{ name: 'Travertin Naturel', nameAr: 'ترافرتين طبيعي', hex: '#D6C4AA', ringLight: true }],
    sizes: ['36 cm'],
    defaultSize: '36 cm',
    stockCount: 4,
    rating: 4.9,
    reviewCount: 24,
    description:
      'Pied sculpté en pierre naturelle de travertin surmonté d’un abat-jour cylindrique en lin lavé diffusant une lumière chaude apaisante.',
    specs: 'Ampoule LED E27 2700K incluse, câble textile tressé 1,8 m avec interrupteur.',
    reviewNote: 'Pièce architecturale phare pour salon ou table de chevet.',
    isBestSeller: true,
    isNew: false,
    isFlashSale: false,
    popularity: 82,
  },
];

export function getCategoryCount(key: CategoryKey): number {
  return PRODUCTS.filter((p) => p.category === key).length;
}

export function getCategoryCountLabel(key: CategoryKey, lang: 'fr' | 'ar'): string {
  const count = getCategoryCount(key);
  if (lang === 'ar') return `${count} منتج`;
  return `${count} article${count > 1 ? 's' : ''}`;
}

export interface CustomerReview {
  id: string;
  author: string;
  location: string;
  quote: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Youssef M.',
    location: 'Achat vérifié · Tunis',
    quote:
      'Commandé mardi matin à La Marsa, reçu mercredi midi avec paiement à la livraison. La coupe du hoodie est incroyable.',
  },
  {
    id: 'rev-2',
    author: 'Sarra K.',
    location: 'Achat vérifié · Sousse',
    quote:
      'Emballage ultra soigné pour les sérums, produits authentiques et service client très réactif sur WhatsApp.',
  },
  {
    id: 'rev-3',
    author: 'Mehdi B.',
    location: 'Achat vérifié · Sfax',
    quote:
      'Le casque ANC et le vase en céramique sont arrivés intacts à Sfax en 48h. Paiement Konnect super fluide.',
  },
];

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

export const PROMO_CODES: Record<string, { type: 'percent' | 'fixed'; value: number; label: string }> = {
  TECOMMERCE10: { type: 'percent', value: 10, label: '-10% (TECOMMERCE10)' },
  TECOMMERCE20: { type: 'percent', value: 20, label: '-20% (TECOMMERCE20)' },
  KAZAR10: { type: 'percent', value: 10, label: '-10% (KAZAR10)' },
  KAZAR20: { type: 'percent', value: 20, label: '-20% (KAZAR20)' },
  TUNIS24: { type: 'fixed', value: 15, label: '-15,00 TND (TUNIS24)' },
};

export const FREE_SHIPPING_THRESHOLD = 150;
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

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
