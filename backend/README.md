# Store backend (Medusa.js)

E-commerce backend for the storefront in `../frontend`, built with
[Medusa.js 2](https://docs.medusajs.com) and PostgreSQL.

You asked for "mudosa.js". That package does not exist. The real framework is
**Medusa.js**, and this folder is a Medusa project.

## What it contains

- Store, region **Tunisie** (TND), tax region, warehouse in Tunis.
- Shipping options: **Livraison standard** 7 TND, **Livraison express** 12 TND.
- 12 products from the storefront catalog, with size and color variants,
  prices in TND, stock levels, French/Arabic titles and product metadata.
- Promotion codes: `TECOMMERCE10`, `TECOMMERCE20`, `KAZAR10`, `KAZAR20`,
  `TUNIS24` (15 TND off).
- Publishable API key for the storefront.
- Admin dashboard and REST APIs: Store API (`/store/*`), Admin API (`/admin/*`).

## Requirements

- Node.js 20 or later.
- PostgreSQL 18 on port **5432** with user `postgres` and password `wowlol`.
  The database name is `medusa`:

```sql
CREATE DATABASE medusa;
```

## Setup

```bash
cd backend
npm install
npx medusa db:migrate     # create the tables
npm run seed              # store, region, products, stock, promo codes
npm run dev               # http://localhost:9000
```

The seed logs the publishable key **token** (`pk_...`). Put that token in
`frontend/.env.local` as `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`:

```bash
cd ../frontend
npm install
npm run dev               # http://localhost:3000
```

The seed script is not fully repeatable: run it on an empty database.
To add only the promo codes again, run:

```bash
npx medusa exec ./src/scripts/seed-promotions.ts
```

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
| `src/scripts/catalog.ts` | Seed catalog for the database |
| `src/scripts/seed.ts` | Seeds store, region, products, stock, promotions |
| `src/scripts/seed-promotions.ts` | Adds promo codes only |
| `medusa-config.ts` | Database and CORS configuration |
| `static/` | Product images |

## Storefront data

The Next.js storefront reads the live catalog, cart, promotions, shipping
options and orders from this backend. `frontend/lib/catalog.ts` maps Medusa
products to the storefront shape. There is no local product fallback.

## Not done yet

- Payments: only the default system payment provider. Add a real provider
  (for example Konnect for Tunisia) before you take real orders.
- The local event bus is used. Add Redis and a production event bus before
  you deploy.
