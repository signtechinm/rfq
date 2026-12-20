import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import FulfillmentTaskModuleService from "../modules/fulfillment-task/service"

type UpdateFulfillmentTaskInput = { id: string; status: "ready_to_pick" | "packed" | "dispatched" | "delivered" | "exception" }

const updateFulfillmentTaskStep = createStep("update-fulfillment-task", async (input: UpdateFulfillmentTaskInput, { container }) => {
  const service = container.resolve<FulfillmentTaskModuleService>("fulfillment_task")
  const before = await service.retrieveFulfillmentTask(input.id)
  const task = await service.updateFulfillmentTasks(input)
  return new StepResponse(task, before)
}, async (before, { container }) => {
  if (!before) return
  const service = container.resolve<FulfillmentTaskModuleService>("fulfillment_task")
  await service.updateFulfillmentTasks(before)
})

export const updateFulfillmentTaskWorkflow = createWorkflow("update-fulfillment-task", (input: UpdateFulfillmentTaskInput) => {
  return new WorkflowResponse(updateFulfillmentTaskStep(input))
})
