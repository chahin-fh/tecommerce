import { CreateInventoryLevelInput, ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
  PromotionStatus,
  PromotionType,
} from "@medusajs/framework/utils";
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createPromotionsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresStep,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import {
  CATEGORIES,
  EXPRESS_SHIPPING_FEE,
  PRODUCTS,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE,
  type SeedProduct,
} from "./catalog";

const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";

const updateStoreCurrencies = createWorkflow(
  "update-store-currencies",
  (input: {
    supported_currencies: { currency_code: string; is_default?: boolean }[];
    store_id: string;
  }) => {
    const normalizedInput = transform({ input }, (data) => {
      return {
        selector: { id: data.input.store_id },
        update: {
          supported_currencies: data.input.supported_currencies.map(
            (currency) => {
              return {
                currency_code: currency.currency_code,
                is_default: currency.is_default ?? false,
              };
            }
          ),
        },
      };
    });

    const stores = updateStoresStep(normalizedInput);

    return new WorkflowResponse(stores);
  }
);

/** "Écru" -> "ECRU" so SKUs stay ASCII and unique. */
function skuPart(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildProductInput(
  product: SeedProduct,
  categoryId: string,
  salesChannelId: string,
  shippingProfileId: string
) {
  const variants: {
    title: string;
    sku: string;
    options: Record<string, string>;
    prices: { amount: number; currency_code: string }[];
  }[] = [];

  for (const size of product.sizes) {
    for (const color of product.colors) {
      variants.push({
        title: `${size} / ${color}`,
        sku: `${skuPart(product.handle)}-${skuPart(size)}-${skuPart(color)}`,
        options: { Taille: size, Couleur: color },
        prices: [{ amount: product.price, currency_code: "tnd" }],
      });
    }
  }

  return {
    title: product.title,
    subtitle: product.title_ar,
    handle: product.handle,
    description: product.description,
    status: ProductStatus.PUBLISHED,
    category_ids: [categoryId],
    shipping_profile_id: shippingProfileId,
    thumbnail: `${BACKEND_URL}/static/${product.image}`,
    images: [
      { url: `${BACKEND_URL}/static/${product.image}` },
      { url: `${BACKEND_URL}/static/kazar_hero_editorial_1797279269793.jpg` },
    ],
    weight: 400,
    options: [
      { title: "Taille", values: product.sizes },
      { title: "Couleur", values: product.colors },
    ],
    variants,
    sales_channels: [{ id: salesChannelId }],
    metadata: {
      title_ar: product.title_ar,
      category: product.category,
      stock_count: product.stock,
      original_price: product.original_price ?? null,
      specs: product.specs,
      review_note: product.review_note,
      rating: product.rating,
      review_count: product.review_count,
      best_seller: product.best_seller,
      is_new: product.is_new,
      flash_sale: product.flash_sale,
      popularity: product.popularity,
      size_options: product.sizes,
      color_options: product.colors,
      default_size: product.sizes[0],
    },
  };
}

export default async function seedStoreData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);

  const countries = ["tn"];

  logger.info("Seeding store data...");
  const [store] = await storeModuleService.listStores();
  let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
    name: "Boutique en ligne",
  });

  if (!defaultSalesChannel.length) {
    // Reuse the sales channel Medusa creates by default so the publishable
    // API key is linked to exactly one sales channel.
    const existingChannels = await salesChannelModuleService.listSalesChannels();
    if (existingChannels.length) {
      defaultSalesChannel = [existingChannels[0]];
    } else {
      const { result: salesChannelResult } = await createSalesChannelsWorkflow(
        container
      ).run({
        input: {
          salesChannelsData: [{ name: "Boutique en ligne" }],
        },
      });
      defaultSalesChannel = salesChannelResult;
    }
  }

  await updateStoreCurrencies(container).run({
    input: {
      store_id: store.id,
      supported_currencies: [{ currency_code: "tnd", is_default: true }],
    },
  });

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        default_sales_channel_id: defaultSalesChannel[0].id,
      },
    },
  });

  logger.info("Seeding region data...");
  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Tunisie",
          currency_code: "tnd",
          countries,
          payment_providers: ["pp_system_default"],
        },
      ],
    },
  });
  const region = regionResult[0];
  logger.info("Finished seeding regions.");

  logger.info("Seeding tax regions...");
  await createTaxRegionsWorkflow(container).run({
    input: countries.map((country_code) => ({
      country_code,
      provider_id: "tp_system",
    })),
  });
  logger.info("Finished seeding tax regions.");

  logger.info("Seeding stock location data...");
  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "Entrepôt Tunis",
          address: {
            city: "Tunis",
            country_code: "TN",
            address_1: "Zone industrielle Charguia",
          },
        },
      ],
    },
  });
  const stockLocation = stockLocationResult[0];

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: { default_location_id: stockLocation.id },
    },
  });

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  });

  logger.info("Seeding fulfillment data...");
  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  });
  let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

  if (!shippingProfile) {
    const { result: shippingProfileResult } =
      await createShippingProfilesWorkflow(container).run({
        input: {
          data: [{ name: "Default Shipping Profile", type: "default" }],
        },
      });
    shippingProfile = shippingProfileResult[0];
  }

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Livraison Tunisie",
    type: "shipping",
    service_zones: [
      {
        name: "Tunisie",
        geo_zones: [{ country_code: "tn", type: "country" }],
      },
    ],
  });

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  });

  const shippingRule = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ];

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Livraison standard",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Standard",
          description: "Livraison en 48h à 72h partout en Tunisie.",
          code: "standard",
        },
        prices: [
          { currency_code: "tnd", amount: STANDARD_SHIPPING_FEE },
          { region_id: region.id, amount: STANDARD_SHIPPING_FEE },
        ],
        rules: shippingRule,
      },
      {
        name: "Livraison express",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Express",
          description: "Livraison en 24h sur le Grand Tunis.",
          code: "express",
        },
        prices: [
          { currency_code: "tnd", amount: EXPRESS_SHIPPING_FEE },
          { region_id: region.id, amount: EXPRESS_SHIPPING_FEE },
        ],
        rules: shippingRule,
      },
    ],
  });
  logger.info("Finished seeding fulfillment data.");

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [defaultSalesChannel[0].id] },
  });
  logger.info("Finished seeding stock location data.");

  logger.info("Seeding publishable API key data...");
  const { data: existingKeys } = await query.graph({
    entity: "api_key",
    fields: ["id", "token"],
    filters: { type: "publishable" },
  });

  let publishableApiKey: { id: string; token?: string } | null =
    existingKeys?.[0] ?? null;

  if (!publishableApiKey) {
    const {
      result: [createdKey],
    } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          { title: "Storefront", type: "publishable", created_by: "" },
        ],
      },
    });
    publishableApiKey = createdKey as { id: string; token?: string };
  }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [defaultSalesChannel[0].id] },
  });
  logger.info(
    `Finished seeding publishable API key data. ID: ${publishableApiKey.id} Token: ${
      publishableApiKey.token ?? "(run: select token from api_key)"
    }`
  );

  logger.info("Seeding product categories...");
  const { result: categoryResult } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: CATEGORIES.map((category) => ({
        name: category.name,
        handle: category.handle,
        is_active: true,
        metadata: { name_ar: category.name_ar },
      })),
    },
  });
  logger.info("Finished seeding product categories.");

  logger.info("Seeding product data...");
  await createProductsWorkflow(container).run({
    input: {
      products: PRODUCTS.map((product) =>
        buildProductInput(
          product,
          categoryResult.find((c) => c.handle === product.category)!.id,
          defaultSalesChannel[0].id,
          shippingProfile.id
        )
      ),
    },
  });
  logger.info(`Finished seeding ${PRODUCTS.length} products.`);

  logger.info("Seeding inventory levels...");
  const { data: variants } = await query.graph({
    entity: "variant",
    fields: [
      "id",
      "sku",
      "inventory_items.inventory_item_id",
      "inventory_items.required_quantity",
    ],
  });

  const stockBySku = new Map<string, number>();
  for (const product of PRODUCTS) {
    for (const size of product.sizes) {
      for (const color of product.colors) {
        const sku = `${skuPart(product.handle)}-${skuPart(size)}-${skuPart(color)}`;
        stockBySku.set(sku, product.stock);
      }
    }
  }

  const inventoryLevels: CreateInventoryLevelInput[] = [];
  for (const variant of variants ?? []) {
    const stock = stockBySku.get(variant.sku ?? "") ?? 0;
    const inventoryItems = (variant as any).inventory_items ?? [];
    for (const item of inventoryItems) {
      if (!item.inventory_item_id) continue;
      inventoryLevels.push({
        location_id: stockLocation.id,
        stocked_quantity: stock,
        inventory_item_id: item.inventory_item_id,
      });
    }
  }

  await createInventoryLevelsWorkflow(container).run({
    input: { inventory_levels: inventoryLevels },
  });
  logger.info("Finished seeding inventory levels data.");

  logger.info("Seeding promotions...");
  await seedPromotions(container);
  logger.info(`Finished seeding ${PROMO_CODES.length} promotion codes.`);
}

/** Creates the store promo codes, skipping codes that already exist. */
export async function seedPromotions(container: any) {
  const { data: existingPromotions } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({
      entity: "promotion",
      fields: ["id", "code"],
    });

  const existingCodes = new Set(
    (existingPromotions ?? []).map((promotion: { code: string }) =>
      promotion.code.toUpperCase()
    )
  );

  const missing = PROMO_CODES.filter(
    (promo) => !existingCodes.has(promo.code.toUpperCase())
  );

  if (!missing.length) {
    return;
  }

  await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: missing.map((promo) => ({
        code: promo.code,
        type: PromotionType.STANDARD,
        status: PromotionStatus.ACTIVE,
        is_automatic: false,
        application_method: {
          type:
            promo.type === "percentage"
              ? ("percentage" as const)
              : ("fixed" as const),
          target_type: "order" as const,
          allocation: "across" as const,
          value: promo.value,
          ...(promo.type === "fixed" ? { currency_code: "tnd" } : {}),
        },
      })),
    },
  });
}
