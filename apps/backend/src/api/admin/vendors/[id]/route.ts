import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import VendorModuleService from "../../../../modules/vendor/service"
import { updateVendorWorkflow } from "../../../../workflows/update-vendor"

type VendorAction = "approve" | "reject"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const action = (req.body as { action?: VendorAction }).action
  if (action !== "approve" && action !== "reject") {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Action must be approve or reject")
  }

  const service = req.scope.resolve<VendorModuleService>("vendor")
  const vendor = await service.retrieveVendor(req.params.id)
  if (vendor.status !== "pending") {
    throw new MedusaError(MedusaError.Types.CONFLICT, "Only pending vendors can be reviewed")
  }

  const { result } = await updateVendorWorkflow(req.scope).run({ input: {
    id: vendor.id,
    status: action === "approve" ? "approved" : "rejected",
  } })
  res.status(200).json({ vendor: result })
}
