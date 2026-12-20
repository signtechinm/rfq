# Phase 1 Demo Data

The files in this folder are development-only data. They must not be used for production sales, regulatory submission, clinical advice or customer communication.

- `demo-wellness-products.csv`: 20 draft wellness products across five fictional vendors.
- Products are created as **drafts** and retain `curation_status: pending`.
- Payments use Medusa's manual/system provider only; no money can be collected.
- Tax, shipping, inventory, vendor settlement, subscription, loyalty and B2B credit behaviour remain demonstration placeholders until real providers and business rules are approved.

Import locally from `apps/backend`:

```bash
DATABASE_URL=postgres://rami:rami@localhost:5433/rami_commerce REDIS_URL=redis://localhost:6379 pnpm exec medusa exec ./src/scripts/import-wellness-products.ts ../../docs/demo-wellness-products.csv
```
