import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

type TrackingBody = { order_number?: unknown; phone?: unknown };

type TrackingStatus =
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "canceled";

/** Compare Tunisian numbers on their last 8 digits, so +216 is optional. */
function localPhone(value: unknown): string {
  return String(value ?? "").replace(/\D/g, "").slice(-8);
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 30;
const attempts = new Map<string, { count: number; resetAt: number }>();

/** Stops one address from guessing phone numbers. Kept in memory, per process. */
function tooManyAttempts(ip: string): boolean {
  const now = Date.now();
  if (attempts.size > 5000) {
    for (const [key, entry] of attempts) if (entry.resetAt < now) attempts.delete(key);
  }
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

/**
 * POST /store/order-tracking  { order_number, phone }
 *
 * Guests have no account, so the phone number given at checkout is the proof
 * of ownership. A wrong phone and an unknown order return the same 404.
 */
export async function POST(
  req: MedusaRequest<TrackingBody>,
  res: MedusaResponse
) {
  if (tooManyAttempts(req.ip ?? "unknown")) {
    res.status(429).json({ message: "Too many attempts. Try again later." });
    return;
  }

  const body = (req.body ?? {}) as TrackingBody;
  const displayId = Number(String(body.order_number ?? "").replace(/\D/g, ""));
  const phone = localPhone(body.phone);

  if (
    !Number.isSafeInteger(displayId) ||
    displayId <= 0 ||
    displayId > 2147483647 ||
    phone.length !== 8
  ) {
    res.status(400).json({ message: "Invalid order number or phone." });
    return;
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "status",
      "created_at",
      "shipping_address.phone",
      "shipping_address.city",
      "shipping_address.province",
      "fulfillments.shipped_at",
      "fulfillments.delivered_at",
      "fulfillments.canceled_at",
    ],
    filters: { display_id: displayId } as Record<string, unknown>,
  });

  const order = data[0] as any;
  if (!order || localPhone(order.shipping_address?.phone) !== phone) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  const fulfillments = (order.fulfillments ?? []).filter(
    (f: any) => f && !f.canceled_at
  );

  let status: TrackingStatus = "confirmed";
  if (order.status === "canceled") status = "canceled";
  else if (fulfillments.length) {
    if (fulfillments.every((f: any) => f.delivered_at)) status = "delivered";
    else if (fulfillments.some((f: any) => f.shipped_at)) status = "shipped";
    else status = "preparing";
  }

  res.json({
    order: {
      display_id: order.display_id,
      created_at: order.created_at,
      city: order.shipping_address?.city ?? null,
      governorate: order.shipping_address?.province ?? null,
      status,
    },
  });
}
