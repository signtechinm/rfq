# Backend Admin — Phase 1

## Implemented

- Medusa backend, PostgreSQL and Redis local development environment.
- Turkey and UAE regions/tax-region baseline.
- Wellness catalogue validation and draft import pipeline.
- Product metadata for ingredients, dietary flags, country registration IDs, required notices and demo vendor name.
- Admin product-detail curation panel for products with a `curation_status` value.
- Admin-only curation endpoint: `POST /admin/catalogue-curation/:id` with `{ "action": "approve" | "reject" }`.
- Vendor module and Admin API: `GET`/`POST /admin/vendors` and `POST /admin/vendors/:id` (approve/reject), with onboarding status, commission rate, country coverage and contact email.
- B2B company module and Admin API: `GET`/`POST /admin/companies`, with approval status, payment terms, credit limit and price tier; the Admin route provides approve/reject controls.
- Company review and pricing eligibility: `GET`/`POST /admin/companies/:id`; only approved companies return their configured B2B price tier.
- B2B cart attachment: `POST /admin/companies/:id/carts/:cart_id` with `{ "customer_id": "cus_..." }` assigns the approved company's native customer group to that customer and attaches the customer to the cart. The configured B2B price list is then available to Medusa's cart pricing context.
- Demo Medusa price lists: B2B Clinic, B2B Pharmacy and B2B Gym, populated with discounted TRY/AED prices for every demo product variant.
- Subscription-plan API: `GET /admin/subscription-plans`; local plans define permitted cadence, discount and country coverage. Recurring payment execution is deferred pending provider selection.
- Operations summary: `GET /admin/operations-summary`; returns live local counts for catalogue curation, orders, vendor/company approval and subscription-plan administration.
- Operations Admin route: `/app/operations`; renders the operations summary inside Medusa Admin.
- Management Admin routes: `/app/vendors`, `/app/companies` and `/app/subscription-plans`; surface the existing vendor, B2B company and subscription-plan APIs inside Medusa Admin.
- Fulfilment queue: `/app/fulfillment-tasks`; staff can view and update local manual fulfilment tasks. This is provider-independent and does not create carrier labels or tracking.
- Integrations: `/app/integrations`; record payment, tax, courier, warehouse and messaging provider choices, countries, notes and readiness without storing credentials. Put real credentials in deployment environment variables only.

Approving a pending product publishes it through Medusa's product workflow and records the curation timestamp. Rejecting keeps it as a draft and records the rejected state. The endpoint refuses to re-curate a non-pending product.

Run `pnpm exec medusa exec ./src/scripts/seed-demo-b2b-pricing-context.ts` after the B2B price-list seed. It idempotently creates the native B2B customer groups and limits each active override price list to its matching group. Then run `pnpm exec medusa exec ./src/scripts/seed-demo-b2b-customers.ts` to create the local-only demo buyer identities and assign their B2B groups.

## Local admin runbook

```bash
cd platform
docker-compose up -d postgres redis
cd apps/backend
DATABASE_URL=postgres://rami:rami@localhost:5433/rami_commerce REDIS_URL=redis://localhost:6379 pnpm exec medusa develop
```

Open `http://localhost:9000/app`, then open a demo product with `curation_status: pending` to use the **Catalogue curation** panel.

The local-only demo administrator created during setup is `admin@rami.local`. Reset its password before any shared use and never use it outside the local development database.

## Still required before production admin acceptance

- Proper role/permission matrix for catalogue, operations, support, vendor and finance staff.
- Vendor onboarding, contract, commission and payout data model.
- B2B company/accounts, price lists, credit terms and approval limits.
- Real payment, tax, courier, warehouse and messaging providers.
- Audit/retention policy, backup configuration and production secrets.
