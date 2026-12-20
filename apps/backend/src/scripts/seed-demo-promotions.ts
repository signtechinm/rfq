import { createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const PROMOTIONS = [
  { code: "WELCOME10", value: 10, description: "Demo first-order discount" },
  { code: "WELLNESS15", value: 15, description: "Demo wellness campaign discount" },
]

export default async function seedDemoPromotions({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: existing } = await query.graph({ entity: "promotion", fields: ["code"] })
  const missing = PROMOTIONS.filter((promotion) => !existing.some((item) => item.code === promotion.code))
  if (missing.length) {
    await createPromotionsWorkflow(container).run({ input: { promotionsData: missing.map((promotion) => ({
      code: promotion.code,
      type: "standard",
      status: "active",
      application_method: { type: "percentage", target_type: "items", allocation: "across", value: promotion.value },
    })) } })
  }
  logger.info(`Demo promotion seed complete: ${missing.length} promotion(s) created`)
}
