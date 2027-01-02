import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  deleteProductsWorkflow,
  deletePromotionsWorkflow,
} from "@medusajs/medusa/core-flows";

/** Products and codes created by the old demo seed. */
const DEMO_HANDLES = [
  "hoodie-heavyweight-480g",
  "casque-studio-anc-pro",
  "serum-eclat-vitamine-c-15",
  "vase-ceramique-mat-sable",
  "sneakers-cuir-minimal",
  "enceinte-nomade-pulse",
  "routine-hydratation-pure",
  "duo-bougie-vase-ambre",
  "tshirt-boxy-280g-charbon",
  "pack-audio-lifestyle-edition-limitee",
  "fluide-solaire-invisible-spf50",
  "lampe-table-travertin-lin",
];
const DEMO_CODES = ["TECOMMERCE20", "KAZAR10", "KAZAR20", "TUNIS24"];

/**
 * Removes the demo products and promo codes from a development database.
 * Orders and your own products are kept. A new server never needs this.
 */
export default async function cleanDemo({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id"],
    filters: { handle: DEMO_HANDLES },
  });
  if (products.length) {
    await deleteProductsWorkflow(container).run({
      input: { ids: products.map((p) => p.id) },
    });
  }

  const { data: promotions } = await query.graph({
    entity: "promotion",
    fields: ["id"],
    filters: { code: DEMO_CODES },
  });
  if (promotions.length) {
    await deletePromotionsWorkflow(container).run({
      input: { ids: promotions.map((p) => p.id) },
    });
  }

  logger.info(`Removed ${products.length} demo products and ${promotions.length} demo codes.`);
}
