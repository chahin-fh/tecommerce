import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createProductCategoriesWorkflow,
  createPromotionsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

/** Handles must match CATEGORY_KEYS in frontend/lib/products.ts. */
const CATEGORIES = [
  { handle: "streetwear", name: "Streetwear", name_ar: "ملابس الشارع" },
  { handle: "cosmetiques", name: "Cosmétiques", name_ar: "مستحضرات التجميل" },
  { handle: "electronique", name: "Électronique", name_ar: "إلكترونيات" },
  { handle: "deco", name: "Déco Maison", name_ar: "ديكور المنزل" },
];

const STANDARD_FEE = 7;
const EXPRESS_FEE = 12;
/** Must match FREE_SHIPPING_THRESHOLD in frontend/lib/site.ts. */
const FREE_SHIPPING_THRESHOLD = 150;

/** Code shown after the newsletter signup on the home page. */
const WELCOME_CODE = { code: "TECOMMERCE10", percentage: 10 };

const FULFILLMENT_SET = "Livraison Tunisie";

/**
 * Prepares an empty database for the storefront: currency, region, taxes,
 * warehouse, delivery, categories, welcome code and storefront key.
 *
 * It creates NO products. Each step only adds what is missing, so running it on
 * every deploy never overwrites a price or setting changed in the admin.
 */
export default async function setupStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const fulfillment = container.resolve(Modules.FULFILLMENT);
  const done = (what: string) => logger.info(`[setup] ${what}`);

  const [store] = await container.resolve(Modules.STORE).listStores();

  // Sales channel
  const channels = await container.resolve(Modules.SALES_CHANNEL).listSalesChannels();
  let channel = channels.find((c) => c.id === store.default_sales_channel_id) ?? channels[0];
  if (!channel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Boutique en ligne" }] },
    });
    channel = result[0];
    done("sales channel created");
  }

  // Region, currency and tax
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "currency_code"],
  });
  let regionId = regions.find((r) => r.currency_code === "tnd")?.id;
  if (!regionId) {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [{ currency_code: "tnd", is_default: true }],
          default_sales_channel_id: channel.id,
        },
      },
    });
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Tunisie",
            currency_code: "tnd",
            countries: ["tn"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    regionId = result[0].id;
    done("region Tunisie (TND) created");
  }

  const taxRegions = await container
    .resolve(Modules.TAX)
    .listTaxRegions({ country_code: "tn" });
  if (!taxRegions.length) {
    await createTaxRegionsWorkflow(container).run({
      input: [{ country_code: "tn", provider_id: "tp_system" }],
    });
    done("tax region created");
  }

  // Delivery. The fulfillment set is the marker for the whole block.
  const sets = await fulfillment.listFulfillmentSets({ name: FULFILLMENT_SET });
  if (!sets.length) {
    const { result: locations } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          { name: "Entrepôt Tunis", address: { city: "Tunis", country_code: "TN", address_1: "Tunis" } },
        ],
      },
    });
    const location = locations[0];
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: { default_location_id: location.id, default_region_id: regionId },
      },
    });
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    });
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: { id: location.id, add: [channel.id] },
    });

    let [profile] = await fulfillment.listShippingProfiles({ type: "default" });
    if (!profile) {
      const { result } = await createShippingProfilesWorkflow(container).run({
        input: { data: [{ name: "Default Shipping Profile", type: "default" }] },
      });
      profile = result[0];
    }

    const set = await fulfillment.createFulfillmentSets({
      name: FULFILLMENT_SET,
      type: "shipping",
      service_zones: [
        { name: "Tunisie", geo_zones: [{ country_code: "tn", type: "country" }] },
      ],
    });
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: set.id },
    });

    const shared = {
      price_type: "flat" as const,
      provider_id: "manual_manual",
      service_zone_id: set.service_zones[0].id,
      shipping_profile_id: profile.id,
      rules: [
        { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
        { attribute: "is_return", value: "false", operator: "eq" as const },
      ],
    };
    // The free prices carry one more rule than the paid ones, so Medusa prefers
    // them once the cart reaches the threshold.
    const freeRule = [
      { attribute: "item_total", operator: "gte" as const, value: FREE_SHIPPING_THRESHOLD },
    ];
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          ...shared,
          name: "Livraison standard",
          type: {
            label: "Standard",
            description: "Livraison en 24 à 48h partout en Tunisie.",
            code: "standard",
          },
          prices: [
            { currency_code: "tnd", amount: STANDARD_FEE },
            { region_id: regionId, amount: STANDARD_FEE },
            { currency_code: "tnd", amount: 0, rules: freeRule },
            { region_id: regionId, amount: 0, rules: freeRule },
          ],
        },
        {
          ...shared,
          name: "Livraison express",
          type: {
            label: "Express",
            description: "Livraison en 24h sur le Grand Tunis.",
            code: "express",
          },
          prices: [
            { currency_code: "tnd", amount: EXPRESS_FEE },
            { region_id: regionId, amount: EXPRESS_FEE },
          ],
        },
      ],
    });
    done("warehouse and delivery options created");
  }

  // Categories
  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["handle"],
  });
  const missing = CATEGORIES.filter((c) => !categories.some((x) => x.handle === c.handle));
  if (missing.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missing.map((c) => ({
          name: c.name,
          handle: c.handle,
          is_active: true,
          metadata: { name_ar: c.name_ar },
        })),
      },
    });
    done(`${missing.length} categories created`);
  }

  // Welcome code
  const { data: promotions } = await query.graph({
    entity: "promotion",
    fields: ["code"],
    filters: { code: WELCOME_CODE.code },
  });
  if (!promotions.length) {
    await createPromotionsWorkflow(container).run({
      input: {
        promotionsData: [
          {
            code: WELCOME_CODE.code,
            type: "standard",
            status: "active",
            is_automatic: false,
            application_method: {
              type: "percentage",
              target_type: "order",
              allocation: "across",
              value: WELCOME_CODE.percentage,
              currency_code: "tnd",
            },
          },
        ],
      },
    });
    done(`promo code ${WELCOME_CODE.code} created`);
  }

  // Storefront key
  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["id", "token", "revoked_at"],
    filters: { type: "publishable" },
  });
  let key = keys.find((k) => !k.revoked_at) as { id: string; token: string } | undefined;
  if (!key) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "Storefront", type: "publishable", created_by: "" }] },
    });
    key = result[0] as { id: string; token: string };
    done("publishable key created");
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: key.id, add: [channel.id] },
  });

  done("store ready");
  // Read by deploy.sh.
  console.log(`PUBLISHABLE_KEY=${key.token}`);
}
