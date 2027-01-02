# Store backend (Medusa.js)

E-commerce backend for the storefront in `../frontend`, built with
[Medusa.js 2](https://docs.medusajs.com) and PostgreSQL.

You asked for "mudosa.js". That package does not exist. The real framework is
**Medusa.js**, and this folder is a Medusa project.

## What it contains

- Store, region **Tunisie** (TND), tax region, warehouse in Tunis.
- Shipping options: **Livraison standard** 7 TND (free from 150 TND),
  **Livraison express** 12 TND (Greater Tunis in the storefront).
- The 4 storefront categories and the promo code `TECOMMERCE10`.
- No products: add yours in the admin (see `../DEPLOY.md`).
- Publishable API key for the storefront.
- Admin dashboard and REST APIs: Store API (`/store/*`), Admin API (`/admin/*`).

## Requirements

- Node.js 20 or later.
- PostgreSQL 18 on port **5432** with user `postgres` and the password set in `.env`.
  The database name is `medusa`:

```sql
CREATE DATABASE medusa;
```

## Setup

```bash
cd backend
npm install
npx medusa db:migrate     # create the tables
npm run setup             # store, region, delivery, categories, promo code, key
npm run dev               # http://localhost:9000

# Production build + start (admin UI is served from .medusa/server):
npm run build
npm start                 # http://localhost:9000
```

The setup prints the publishable key **token** (`pk_...`). Put that token in
`frontend/.env.local` as `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`:

```bash
cd ../frontend
npm install
npm run dev               # http://localhost:3000
```

The setup only adds what is missing, so it is safe to run again.

To remove the products of the old demo seed from a development database:

```bash
npm run clean:demo
```

## Custom store routes

| Route | Body | Purpose |
| --- | --- | --- |
| `POST /store/order-tracking` | `order_number`, `phone` | Live order status for guests |
| `POST /store/newsletter` | `email` | Saves a subscriber as a customer with `metadata.newsletter` |

## Admin

- URL: http://localhost:9000/app
- Create the first admin user with `npx medusa user -e admin@tecommerce.tn -p Admin12345!`

Change the password before you deploy.

## Environment (`backend/.env`)

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `STORE_CORS` / `ADMIN_CORS` / `AUTH_CORS` | Allowed browser origins |
| `JWT_SECRET` / `COOKIE_SECRET` | Signing secrets, replace in production |

## Main API examples

```bash
# Products (the publishable key is required)
curl -H "x-publishable-api-key: pk_..." \
  "http://localhost:9000/store/products?limit=10"

# One product
curl -H "x-publishable-api-key: pk_..." \
  "http://localhost:9000/store/products?handle=hoodie-heavyweight-480g"

# Regions
curl -H "x-publishable-api-key: pk_..." "http://localhost:9000/store/regions"
```

The publishable key is in the Medusa admin under Settings → Publishable API Keys.
The `x-publishable-api-key` header takes the **token** (`pk_...`), not the id (`apk_...`).

## Images

Product images are served from `backend/static/` at
`http://localhost:9000/static/<file>.jpg`.

## Code layout

| Path | Purpose |
| --- | --- |
| `src/scripts/setup-store.ts` | Prepares an empty store, no products |
| `src/scripts/clean-demo.ts` | Removes the old demo products |
| `medusa-config.ts` | Database and CORS configuration |
| `static/` | Product images |

## Storefront data

The Next.js storefront reads the live catalog, cart, promotions, shipping
options and orders from this backend. `frontend/lib/catalog.ts` maps Medusa
products to the storefront shape. There is no local product fallback.

## Not done yet

- Payments: only the default system payment provider. Add a real provider
  (for example Konnect for Tunisia) before you take real orders.
- Redis is used in production only. Development keeps events in memory.
