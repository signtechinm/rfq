import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import FulfillmentTaskModuleService from "../../../modules/fulfillment-task/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<FulfillmentTaskModuleService>("fulfillment_task")
  const tasks = await service.listFulfillmentTasks({}, { order: { created_at: "ASC" } })
  res.status(200).json({ fulfillment_tasks: tasks })
}
