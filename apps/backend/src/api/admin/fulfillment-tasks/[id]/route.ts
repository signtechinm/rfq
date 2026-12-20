import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { updateFulfillmentTaskWorkflow } from "../../../../workflows/update-fulfillment-task"

const statuses = ["ready_to_pick", "packed", "dispatched", "delivered", "exception"] as const

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const status = (req.body as { status?: string }).status
  if (!statuses.includes(status as typeof statuses[number])) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid fulfilment task status")
  const { result: fulfillment_task } = await updateFulfillmentTaskWorkflow(req.scope).run({ input: { id: req.params.id, status: status as typeof statuses[number] } })
  res.status(200).json({ fulfillment_task })
}
