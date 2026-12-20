import { createCustomerGroupsWorkflow, updatePriceListsWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const TIERS = ["clinic", "pharmacy", "gym"] as const

const titleForTier = (tier: string) => `B2B ${tier.charAt(0).toUpperCase()}${tier.slice(1)}`

export default async function seedDemoB2bPricingContext({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: groups } = await query.graph({ entity: "customer_group", fields: ["id", "name"] })
  const missing = TIERS.filter((tier) => !groups.some((group) => group.name === titleForTier(tier)))
  if (missing.length) {
    await createCustomerGroupsWorkflow(container).run({ input: {
      customersData: missing.map((tier) => ({ name: titleForTier(tier) })),
    } })
  }

  const { data: updatedGroups } = await query.graph({ entity: "customer_group", fields: ["id", "name"] })
  const { data: priceLists } = await query.graph({ entity: "price_list", fields: ["id", "title"] })
  const priceListsData = TIERS.flatMap((tier) => {
    const group = updatedGroups.find((item) => item.name === titleForTier(tier))
    const priceList = priceLists.find((item) => item.title === titleForTier(tier))
    return group && priceList ? [{
      id: priceList.id,
      status: "active" as const,
      type: "override" as const,
      rules: { "customer.groups.id": [group.id] },
    }] : []
  })
  if (priceListsData.length) await updatePriceListsWorkflow(container).run({ input: { price_lists_data: priceListsData } })
  logger.info(`B2B pricing context seed complete: ${missing.length} customer group(s) created, ${priceListsData.length} price list(s) configured`)
}
