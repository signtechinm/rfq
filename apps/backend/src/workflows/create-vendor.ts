import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import VendorModuleService from "../modules/vendor/service"

type CreateVendorInput = {
  name: string
  contact_email: string | null
  commission_rate: number
  country_codes: string | null
}

const createVendorStep = createStep(
  "create-vendor",
  async (input: CreateVendorInput, { container }) => {
    const vendorService = container.resolve<VendorModuleService>("vendor")
    const vendor = await vendorService.createVendors({ ...input, status: "pending" })
    return new StepResponse(vendor, vendor.id)
  },
  async (vendorId, { container }) => {
    if (!vendorId) return
    const vendorService = container.resolve<VendorModuleService>("vendor")
    await vendorService.deleteVendors(vendorId)
  }
)

export const createVendorWorkflow = createWorkflow(
  "create-vendor",
  (input: CreateVendorInput) => {
    const vendor = createVendorStep(input)
    return new WorkflowResponse(vendor)
  }
)
