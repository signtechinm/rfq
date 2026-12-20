import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import CompanyModuleService from "../../../modules/company/service"
import { createCompanyWorkflow } from "../../../workflows/create-company"

type CreateCompanyBody = { name?: string; contact_email?: string; country_code?: string; payment_terms_days?: number; credit_limit?: number; price_tier?: string }

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<CompanyModuleService>("company")
  res.status(200).json({ companies: await service.listCompanies({}, { order: { name: "ASC" } }) })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as CreateCompanyBody
  if (!body.name?.trim() || !body.country_code?.trim()) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Company name and country code are required")
  if ((body.credit_limit ?? 0) < 0 || (body.payment_terms_days ?? 0) < 0) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Credit limit and payment terms cannot be negative")
  const { result: company } = await createCompanyWorkflow(req.scope).run({ input: {
    name: body.name.trim(), contact_email: body.contact_email?.trim() || null, country_code: body.country_code.toLowerCase(),
    payment_terms_days: body.payment_terms_days ?? 0, credit_limit: body.credit_limit ?? 0, price_tier: body.price_tier?.trim() || "standard",
  } })
  res.status(201).json({ company })
}
