import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  createCustomersWorkflow,
  updateCustomersWorkflow,
} from "@medusajs/medusa/core-flows";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /store/newsletter  { email }
 *
 * Subscribers are stored as customers with `metadata.newsletter = true`, so
 * they are visible in the Medusa admin. The answer never reveals whether the
 * address was already known.
 */
export async function POST(
  req: MedusaRequest<{ email?: unknown }>,
  res: MedusaResponse
) {
  const raw = (req.body as { email?: unknown } | undefined)?.email;
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    res.status(400).json({ message: "Invalid email." });
    return;
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity: "customer",
    fields: ["id", "metadata"],
    filters: { email },
  });

  const existing = data[0];
  if (!existing) {
    await createCustomersWorkflow(req.scope).run({
      input: { customersData: [{ email, metadata: { newsletter: true } }] },
    });
  } else if (!existing.metadata?.newsletter) {
    await updateCustomersWorkflow(req.scope).run({
      input: {
        selector: { id: existing.id },
        update: { metadata: { ...(existing.metadata ?? {}), newsletter: true } },
      },
    });
  }

  res.json({ success: true });
}
