/**
 * Store catalog copied from the Next.js storefront (frontend/lib/products.ts).
 * The backend is the source of truth for prices, stock and variants.
 */

export interface SeedProduct {
  handle: string;
  title: string;
  title_ar: string;
  category: string;
  price: number;
  original_price?: number;
  description: string;
  specs: string;
  review_note: string;
  colors: string[];
  sizes: string[];
  stock: number;
  rating: number;
  review_count: number;
  best_seller: boolean;
  is_new: boolean;
  flash_sale: boolean;
  popularity: number;
  image: string;
}

export const CATEGORIES = [
  { handle: "streetwear", name: "Streetwear", name_ar: "ملابس الشارع" },
  { handle: "cosmetiques", name: "Cosmétiques", name_ar: "مستحضرات التجميل" },
  { handle: "electronique", name: "Électronique", name_ar: "إلكترونيات" },
  { handle: "deco", name: "Déco Maison", name_ar: "ديكور المنزل" },
];

export const PROMO_CODES: {
  code: string;
  type: "percentage" | "fixed";
  value: number;
}[] = [
  { code: "TECOMMERCE10", type: "percentage", value: 10 },
  { code: "TECOMMERCE20", type: "percentage", value: 20 },
  { code: "KAZAR10", type: "percentage", value: 10 },
  { code: "KAZAR20", type: "percentage", value: 20 },
  { code: "TUNIS24", type: "fixed", value: 15 },
];

export const STANDARD_SHIPPING_FEE = 7;
export const EXPRESS_SHIPPING_FEE = 12;
export const FREE_SHIPPING_THRESHOLD = 150;

export const PRODUCTS: SeedProduct[] = [
  {
    handle: "hoodie-heavyweight-480g",
    title: "Hoodie Heavyweight 480g",
    title_ar: "هودي قطن ثقيل 480 غ",
    category: "streetwear",
    price: 149,
    original_price: 189,
    description:
      "Confectionné en coton peigné 480 GSM ultra-épais avec coupe boxy moderne, capuche doublée sans cordon et finitions côtelées haute tenue.",
    specs:
      "100% coton biologique 480 g/m². Lavage en machine à 30°C sur l'envers. Conçu et expédié depuis notre studio de Tunis.",
    review_note: "98% des clients recommandent de prendre votre taille habituelle.",
    colors: ["Noir Charbon", "Écru", "Terracotta"],
    sizes: ["S", "M", "L", "XL"],
    stock: 4,
    rating: 4.9,
    review_count: 128,
    best_seller: true,
    is_new: false,
    flash_sale: true,
    popularity: 99,
    image: "kazar_prod_hoodie_1797279270022.jpg",
  },
  {
    handle: "casque-studio-anc-pro",
    title: "Casque Studio ANC Pro",
    title_ar: "سماعات ستوديو ANC برو",
    category: "electronique",
    price: 329,
    description:
      "Réduction active du bruit hybride jusqu'à -42 dB, transducteurs dynamiques 40 mm et 55 heures d'autonomie pour vos déplacements et sessions studio.",
    specs:
      "Bluetooth 5.4 multipoint, USB-C charge rapide (10 min = 5h), coussinets mémoire de forme. Garantie tecommerce 12 mois.",
    review_note:
      "96% des utilisateurs saluent le confort longue durée et la clarté des basses.",
    colors: ["Noir Charbon", "Gris Pierre"],
    sizes: ["Unique"],
    stock: 9,
    rating: 4.9,
    review_count: 84,
    best_seller: true,
    is_new: true,
    flash_sale: true,
    popularity: 95,
    image: "kazar_prod_headphones_1797279270342.jpg",
  },
  {
    handle: "serum-eclat-vitamine-c-15",
    title: "Sérum Éclat Vitamine C 15%",
    title_ar: "سيروم الإشراقة فيتامين C 15%",
    category: "cosmetiques",
    price: 79,
    original_price: 95,
    description:
      "Formule stabilisée à 15% d'acide L-ascorbique pur enrichie en acide férulique et vitamine E pour unifier le teint et protéger du stress oxydatif.",
    specs:
      "Flacon verre ambré anti-UV 30 ml. Sans parfum synthétique, testé dermatologiquement. Appliquer 3 gouttes chaque matin.",
    review_note:
      "Éclat visible constaté dès 14 jours par 94% de nos clientes à Tunis et Sousse.",
    colors: ["Ambre Pur"],
    sizes: ["30 ml", "50 ml"],
    stock: 3,
    rating: 4.8,
    review_count: 156,
    best_seller: true,
    is_new: false,
    flash_sale: false,
    popularity: 97,
    image: "kazar_prod_serum_1797279270889.jpg",
  },
  {
    handle: "vase-ceramique-mat-sable",
    title: "Vase Céramique Mat Sable",
    title_ar: "مزهرية خزف رملي غير لامع",
    category: "deco",
    price: 115,
    original_price: 135,
    description:
      "Façonné à la main à Nabeul en grès chamotté haute température. Sa silhouette organique asymétrique sublime branches sèches et bouquets minimalistes.",
    specs:
      "Hauteur 24 cm, diamètre 14 cm. Intérieur émaillé étanche pour fleurs fraîches. Emballage renforcé anti-choc.",
    review_note:
      "Chaque pièce porte la signature artisanale subtile du modelage manuel.",
    colors: ["Sable Brut", "Écru"],
    sizes: ["24 cm", "32 cm"],
    stock: 6,
    rating: 4.9,
    review_count: 62,
    best_seller: true,
    is_new: false,
    flash_sale: false,
    popularity: 88,
    image: "kazar_prod_vase_1797279270341.jpg",
  },
  {
    handle: "sneakers-cuir-minimal",
    title: "Sneakers Cuir Minimal",
    title_ar: "حذاء رياضي جلد مينيمال",
    category: "streetwear",
    price: 249,
    description:
      "Cuir pleine fleur italien et empiècements en suède anthracite montés sur une semelle Margom cousue latéralement pour une durabilité exemplaire.",
    specs:
      "Doublure cuir respirant, semelle intérieure amovible, lacets cirés ton sur ton. Livrées avec pochon en coton.",
    review_note: "Chausse normalement. Prenez votre pointure habituelle.",
    colors: ["Écru", "Noir Charbon", "Gris Pierre"],
    sizes: ["40", "41", "42", "43", "44"],
    stock: 7,
    rating: 4.8,
    review_count: 49,
    best_seller: false,
    is_new: true,
    flash_sale: false,
    popularity: 91,
    image: "kazar_prod_sneakers_1797279270665.jpg",
  },
  {
    handle: "enceinte-nomade-pulse",
    title: "Enceinte Nomade Pulse",
    title_ar: "مكبر صوت محمول بالس",
    category: "electronique",
    price: 179,
    description:
      "Son 360° puissant dans un châssis aluminium anodisé étanche IP67. Parfaite pour vos terrasses à La Marsa ou vos escapades week-end.",
    specs:
      "20W RMS, autonomie 18h, couplage stéréo TWS, port USB-C. Poids 490 g.",
    review_note: "Excellente tenue des basses même en extérieur.",
    colors: ["Noir Charbon", "Terracotta"],
    sizes: ["Compact"],
    stock: 11,
    rating: 4.7,
    review_count: 37,
    best_seller: false,
    is_new: true,
    flash_sale: true,
    popularity: 85,
    image: "kazar_prod_headphones_1797279270342.jpg",
  },
  {
    handle: "routine-hydratation-pure",
    title: "Routine Hydratation Pure",
    title_ar: "روتين الترطيب النقي",
    category: "cosmetiques",
    price: 135,
    description:
      "Trio essentiel nettoyant doux pH 5.5, sérum acide hyaluronique triple poids moléculaire et crème barrière céramides.",
    specs:
      "Convient aux peaux sensibles et mixtes. Sans alcool desséchant ni silicones.",
    review_note: "Le coffret soin le plus offert cette saison.",
    colors: ["Formule Douce"],
    sizes: ["Coffret 3 soins"],
    stock: 8,
    rating: 4.9,
    review_count: 73,
    best_seller: false,
    is_new: true,
    flash_sale: false,
    popularity: 83,
    image: "kazar_prod_serum_1797279270889.jpg",
  },
  {
    handle: "duo-bougie-vase-ambre",
    title: "Duo Bougie & Vase Ambre",
    title_ar: "ثنائي شمعة ومزهرية العنبر",
    category: "deco",
    price: 159,
    description:
      "Association harmonieuse de notre vase sculptural en grès sable et une bougie cire de soja parfumée fleur de figuier & cèdre blanc.",
    specs: "Bougie 220 g (45h de combustion), mèche coton bio. Vase hauteur 20 cm.",
    review_note: "Idéal en cadeau de pendaison de crémaillère.",
    colors: ["Sable & Ambre", "Noir Charbon"],
    sizes: ["Coffret Duo"],
    stock: 5,
    rating: 4.9,
    review_count: 41,
    best_seller: false,
    is_new: true,
    flash_sale: false,
    popularity: 80,
    image: "kazar_prod_vase_1797279270341.jpg",
  },
  {
    handle: "tshirt-boxy-280g-charbon",
    title: "T-Shirt Boxy 280g Charbon",
    title_ar: "تيشيرت بوكسي 280 غ فحمي",
    category: "streetwear",
    price: 75,
    original_price: 95,
    description:
      "Jersey lourd 280 GSM à col rond épais qui ne se détend pas. Tombé structuré inspiré des basiques japonais.",
    specs: "100% coton peigné prérétréci. Coutures renforcées aux épaules.",
    review_note:
      "Coupe ample volontaire ; prenez une taille en dessous pour un rendu ajusté.",
    colors: ["Noir Charbon", "Écru", "Gris Pierre"],
    sizes: ["S", "M", "L", "XL"],
    stock: 14,
    rating: 4.8,
    review_count: 92,
    best_seller: true,
    is_new: false,
    flash_sale: true,
    popularity: 90,
    image: "kazar_prod_hoodie_1797279270022.jpg",
  },
  {
    handle: "pack-audio-lifestyle-edition-limitee",
    title: "Pack Audio & Lifestyle Édition Limitée",
    title_ar: "باقة الصوت ونمط الحياة إصدار محدود",
    category: "electronique",
    price: 389,
    original_price: 549,
    description:
      "Coffret Vente Flash réunissant le Casque Studio ANC Pro et notre Hoodie Heavyweight 480g à tarif préférentiel exclusif.",
    specs:
      "Garantie 12 mois sur le casque. Échange taille hoodie gratuit sous 7 jours.",
    review_note: "Stock strictement limité à 20 packs pour le Drop Hiver.",
    colors: ["Noir Charbon"],
    sizes: ["M", "L", "XL"],
    stock: 3,
    rating: 5.0,
    review_count: 29,
    best_seller: true,
    is_new: false,
    flash_sale: true,
    popularity: 94,
    image: "kazar_prod_headphones_1797279270342.jpg",
  },
  {
    handle: "fluide-solaire-invisible-spf50",
    title: "Fluide Solaire Invisible SPF50+",
    title_ar: "واقي شمس شفاف SPF50+",
    category: "cosmetiques",
    price: 68,
    description:
      "Protection UVA/UVB très haute tolérance sans trace blanche ni film gras, formulée pour le soleil méditerranéen.",
    specs:
      "50 ml, résistant à la transpiration, non comédogène, enrichi en niacinamide.",
    review_note:
      "Zéro brillance sous le maquillage ou après application du sérum.",
    colors: ["Fini Mat"],
    sizes: ["50 ml"],
    stock: 19,
    rating: 4.8,
    review_count: 112,
    best_seller: true,
    is_new: false,
    flash_sale: false,
    popularity: 86,
    image: "kazar_prod_serum_1797279270889.jpg",
  },
  {
    handle: "lampe-table-travertin-lin",
    title: "Lampe de Table Travertin & Lin",
    title_ar: "مصباح طاولة من الترافرتين والكتان",
    category: "deco",
    price: 215,
    description:
      "Pied sculpté en pierre naturelle de travertin surmonté d’un abat-jour cylindrique en lin lavé diffusant une lumière chaude apaisante.",
    specs:
      "Ampoule LED E27 2700K incluse, câble textile tressé 1,8 m avec interrupteur.",
    review_note: "Pièce architecturale phare pour salon ou table de chevet.",
    colors: ["Travertin Naturel"],
    sizes: ["36 cm"],
    stock: 4,
    rating: 4.9,
    review_count: 24,
    best_seller: true,
    is_new: false,
    flash_sale: false,
    popularity: 82,
    image: "kazar_prod_vase_1797279270341.jpg",
  },
];
