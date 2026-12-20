# Rami Commerce Platform

Phase 1 implementation of the Turkey/UAE health and wellness commerce platform.

## Current implementation slice

- Medusa v2 backend and Next.js storefront scaffold
- Local PostgreSQL 16 and Redis 7 services through Docker Compose
- Explicit Turkey (TRY, EN/TR, KDV) and UAE (AED, EN, Arabic-ready, VAT) market baseline in `apps/backend/src/lib/market-config.ts`
- Development-only environment template; secrets must never be committed

## Local setup

1. Copy `apps/backend/.env.template` to `apps/backend/.env` and replace the two development secrets. The local PostgreSQL port is `5433` to avoid collisions with other projects.
2. Ensure Docker Desktop/Colima is running, then start local dependencies: `docker-compose up -d postgres redis`.
3. Install workspace dependencies: `pnpm install`.
4. Run Medusa migrations from `apps/backend`: `pnpm medusa db:migrate`.
5. Start the backend: `pnpm backend:dev`.
6. Configure the resulting publishable API key in `apps/storefront/.env.local`, then start the storefront: `pnpm storefront:dev`.

To add the Phase 1 Turkey/UAE regions and tax-region baseline to a migrated local database, run from `apps/backend`:

```bash
DATABASE_URL=postgres://rami:rami@localhost:5433/rami_commerce REDIS_URL=redis://localhost:6379 pnpm exec medusa exec ./src/scripts/seed-phase-one-markets.ts
```

Validate the first catalogue pilot before import (the CSV schema is in `docs/wellness-product-import-template.csv`):

```bash
pnpm exec medusa exec ./src/scripts/validate-wellness-product-import.ts ../../docs/wellness-product-import-template.csv
```

After validation, import the approved pilot as draft products for curation:

```bash
pnpm exec medusa exec ./src/scripts/import-wellness-products.ts ../../docs/wellness-product-import-template.csv
```

The local backend is served on port 9000, the Medusa Admin is at `/app`, and the storefront starter runs on port 8000. Do not enable a live payment, tax, courier or messaging provider until it is selected and approved in the Phase 1 scope matrix.

## Next implementation tasks

1. Replace the starter regional seed with the approved Turkey/UAE sales channels, regions, tax rules and shipping options.
2. Build the wellness product attribute model and pilot 20-product import.
3. Establish the admin roles and product-approval workflow.
4. Connect the storefront to the approved country and catalogue APIs.

See `../docs/PHASE_1_PLAN.md` for the delivery sequence and `../docs/PROJECT_STATUS.md` for status tracking.
