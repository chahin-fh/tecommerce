import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { seedPromotions } from "./seed";

export default async function seedPromotionCodes({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  logger.info("Seeding promotion codes...");
  await seedPromotions(container);
  logger.info("Finished seeding promotion codes.");
}
