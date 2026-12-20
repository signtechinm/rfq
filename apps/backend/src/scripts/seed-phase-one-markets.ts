/**
 * Adds the Phase 1 Turkey and UAE market baseline to a development database.
 *
 * It intentionally does not remove the starter's demo data and is idempotent,
 * so it is safe to run while the real catalogue-import mapping is developed.
 *
 * Run from apps/backend:
 * DATABASE_URL=postgres://rami:rami@localhost:5433/rami_commerce \
 * REDIS_URL=redis://localhost:6379 \
 * pnpm exec medusa exec ./src/scripts/seed-phase-one-markets.ts
 */
import {
  createRegionsWorkflow,
  createTaxRegionsWorkflow,
} from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import { PHASE_ONE_MARKETS } from "../lib/market-config"

export default async function seedPhaseOneMarkets({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "countries.iso_2"],
  })

  const missingMarkets = PHASE_ONE_MARKETS.filter(
    (market) =>
      !regions.some((region) =>
        region.countries?.some((country) => country?.iso_2 === market.code)
      )
  )

  if (missingMarkets.length) {
    await createRegionsWorkflow(container).run({
      input: {
        regions: missingMarkets.map((market) => ({
          name: market.name,
          currency_code: market.currencyCode,
          countries: [market.code],
          payment_providers: ["pp_system_default"],
          metadata: {
            locales: market.locales,
            tax_label: market.taxLabel,
            tax_included: market.taxIncluded,
            required_product_notice: market.requiredProductNotice,
          },
        })),
      },
    })
    logger.info(`Created ${missingMarkets.length} Phase 1 region(s)`)
  }

  const { data: taxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code"],
  })
  const missingTaxRegions = PHASE_ONE_MARKETS.filter(
    (market) =>
      !taxRegions.some((taxRegion) => taxRegion.country_code === market.code)
  )

  if (missingTaxRegions.length) {
    await createTaxRegionsWorkflow(container).run({
      input: missingTaxRegions.map((market) => ({
        country_code: market.code,
        provider_id: "tp_system",
      })),
    })
    logger.info(`Created ${missingTaxRegions.length} Phase 1 tax region(s)`)
  }

  logger.info("Phase 1 Turkey/UAE market baseline is ready")
}
