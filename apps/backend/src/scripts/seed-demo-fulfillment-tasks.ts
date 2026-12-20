import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import FulfillmentTaskModuleService from "../modules/fulfillment-task/service"

const tasks = [
  { order_reference: "DEMO-TR-1001", customer_name: "Istanbul Wellness Clinic", country_code: "tr", vendor_name: "Anatolia Botanics", status: "ready_to_pick", notes: "Demo task only" },
  { order_reference: "DEMO-TR-1002", customer_name: "Bosporus Pharmacy Group", country_code: "tr", vendor_name: "Marmara Nutrition Lab", status: "packed", notes: "Demo task only" },
  { order_reference: "DEMO-AE-1003", customer_name: "Dubai Longevity Centre", country_code: "ae", vendor_name: "Desert Bloom Wellness", status: "dispatched", notes: "Demo task only" },
  { order_reference: "DEMO-AE-1004", customer_name: "Abu Dhabi Fitness Collective", country_code: "ae", vendor_name: "Gulf Active Nutrition", status: "exception", notes: "Demo address verification required" },
]

export default async function seedDemoFulfillmentTasks({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<FulfillmentTaskModuleService>("fulfillment_task")
  const existing = await service.listFulfillmentTasks({})
  const missing = tasks.filter((task) => !existing.some((item) => item.order_reference === task.order_reference))
  if (missing.length) await service.createFulfillmentTasks(missing)
  logger.info(`Demo fulfillment-task seed complete: ${missing.length} task(s) created`)
}
