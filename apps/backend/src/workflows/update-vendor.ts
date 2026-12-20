import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import VendorModuleService from "../modules/vendor/service"

type UpdateVendorInput = { id: string; status: "approved" | "rejected" }

const updateVendorStep = createStep("update-vendor", async (input: UpdateVendorInput, { container }) => {
  const service = container.resolve<VendorModuleService>("vendor")
  const before = await service.retrieveVendor(input.id)
  const vendor = await service.updateVendors(input)
  return new StepResponse(vendor, before)
}, async (before, { container }) => {
  if (!before) return
  const service = container.resolve<VendorModuleService>("vendor")
  await service.updateVendors(before)
})

export const updateVendorWorkflow = createWorkflow("update-vendor", (input: UpdateVendorInput) => {
  return new WorkflowResponse(updateVendorStep(input))
})
