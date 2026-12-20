import { createPriceListPricesWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const TIER_FACTORS: Record<string, number> = {
  "B2B Clinic": 0.8,
  "B2B Pharmacy": 0.85,
  "B2B Gym": 0.9,
}

export default async function seedB2bTierPrices({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: priceLists } = await query.graph({ entity: "price_list", fields: ["id", "title", "prices.id"] })
  const { data: products } = await query.graph({ entity: "product", fields: ["handle", "variants.id", "variants.price_set.prices.amount", "variants.price_set.prices.currency_code"] })
  const demoVariants = products.filter((product) => product.handle?.startsWith("demo-")).flatMap((product) => product.variants ?? [])

  const data = priceLists.flatMap((priceList) => {
    const factor = TIER_FACTORS[priceList.title ?? ""]
    if (!factor || priceList.prices?.length) return []
    return [{
      id: priceList.id,
      prices: demoVariants.flatMap((variant) => (variant.price_set?.prices ?? []).flatMap((price) => {
        if (!price || (price.currency_code !== "try" && price.currency_code !== "aed")) return []
        return [{
          variant_id: variant.id,
          currency_code: price.currency_code,
          amount: Math.round(Number(price.amount) * factor),
        }]
      })),
    }]
  })
  if (data.length) await createPriceListPricesWorkflow(container).run({ input: { data } })
  logger.info(`B2B tier-price seed complete: ${data.length} price list(s) populated`)
}
