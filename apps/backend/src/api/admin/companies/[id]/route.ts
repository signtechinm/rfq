import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import CompanyModuleService from "../../../../modules/company/service"
import { updateCompanyWorkflow } from "../../../../workflows/update-company"

type CompanyAction = "approve" | "reject"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const action = (req.body as { action?: CompanyAction }).action
  if (action !== "approve" && action !== "reject") throw new MedusaError(MedusaError.Types.INVALID_DATA, "Action must be approve or reject")
  const service = req.scope.resolve<CompanyModuleService>("company")
  const company = await service.retrieveCompany(req.params.id)
  if (company.status !== "pending") throw new MedusaError(MedusaError.Types.CONFLICT, "Only pending companies can be reviewed")
  const { result } = await updateCompanyWorkflow(req.scope).run({ input: { id: company.id, status: action === "approve" ? "approved" : "rejected" } })
  res.status(200).json({ company: result })
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<CompanyModuleService>("company")
  const company = await service.retrieveCompany(req.params.id)
  const eligible = company.status === "approved"
  const tierTitle = eligible ? `B2B ${company.price_tier.charAt(0).toUpperCase()}${company.price_tier.slice(1)}` : null
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: priceLists } = tierTitle ? await query.graph({ entity: "price_list", fields: ["id", "title"], filters: { title: tierTitle } }) : { data: [] }
  res.status(200).json({ company, eligible_for_b2b_pricing: eligible, applied_price_tier: eligible ? company.price_tier : "standard", price_list_id: priceLists[0]?.id ?? null })
}
