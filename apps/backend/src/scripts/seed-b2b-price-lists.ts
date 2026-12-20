import { createPriceListsWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const PRICE_TIERS = [
  { title: "B2B Clinic", description: "Demo approved clinic pricing tier" },
  { title: "B2B Pharmacy", description: "Demo approved pharmacy pricing tier" },
  { title: "B2B Gym", description: "Demo approved fitness pricing tier" },
]

export default async function seedB2bPriceLists({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: existing } = await query.graph({ entity: "price_list", fields: ["title"] })
  const missing = PRICE_TIERS.filter((tier) => !existing.some((priceList) => priceList.title === tier.title))
  if (missing.length) await createPriceListsWorkflow(container).run({ input: { price_lists_data: missing } })
  logger.info(`B2B price-list seed complete: ${missing.length} list(s) created`)
}
