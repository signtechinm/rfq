import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import SubscriptionPlanModuleService from "../../../modules/subscription-plan/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<SubscriptionPlanModuleService>("subscription_plan")
  const plans = await service.listSubscriptionPlans({}, { order: { interval_days: "ASC" } })
  res.status(200).json({ plans })
}
