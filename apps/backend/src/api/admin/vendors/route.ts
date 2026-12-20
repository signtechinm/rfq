import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import VendorModuleService from "../../../modules/vendor/service"
import { createVendorWorkflow } from "../../../workflows/create-vendor"

type CreateVendorBody = {
  name?: string
  contact_email?: string
  commission_rate?: number
  country_codes?: string
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const vendorService = req.scope.resolve<VendorModuleService>("vendor")
  const vendors = await vendorService.listVendors({}, { order: { name: "ASC" } })
  res.status(200).json({ vendors })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as CreateVendorBody
  if (!body.name?.trim()) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Vendor name is required")
  }
  if (body.commission_rate !== undefined && (body.commission_rate < 0 || body.commission_rate > 100)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Commission rate must be between 0 and 100")
  }

  const { result: vendor } = await createVendorWorkflow(req.scope).run({ input: {
    name: body.name.trim(),
    contact_email: body.contact_email?.trim() || null,
    commission_rate: body.commission_rate ?? 0,
    country_codes: body.country_codes?.trim().toLowerCase() || null,
  } })
  res.status(201).json({ vendor })
}
