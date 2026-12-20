import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import SubscriptionPlanModuleService from "../modules/subscription-plan/service"

const PLANS = [
  { name: "Monthly Subscribe & Save", interval_days: 30, discount_percent: 10, eligible_country_codes: "tr,ae" },
  { name: "Bi-monthly Wellness Refill", interval_days: 60, discount_percent: 12, eligible_country_codes: "tr,ae" },
]

export default async function seedDemoSubscriptionPlans({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<SubscriptionPlanModuleService>("subscription_plan")
  const existing = await service.listSubscriptionPlans({})
  const missing = PLANS.filter((plan) => !existing.some((item) => item.name === plan.name))
  if (missing.length) await service.createSubscriptionPlans(missing.map((plan) => ({ ...plan, status: "active" })))
  logger.info(`Demo subscription-plan seed complete: ${missing.length} plan(s) created`)
}
