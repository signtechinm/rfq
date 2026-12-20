import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import CompanyModuleService from "../modules/company/service"

export type CreateCompanyInput = {
  name: string
  contact_email: string | null
  country_code: string
  payment_terms_days: number
  credit_limit: number
  price_tier: string
}

const createCompanyStep = createStep("create-company", async (input: CreateCompanyInput, { container }) => {
  const service = container.resolve<CompanyModuleService>("company")
  const company = await service.createCompanies({ ...input, status: "pending" })
  return new StepResponse(company, company.id)
}, async (companyId, { container }) => {
  if (!companyId) return
  const service = container.resolve<CompanyModuleService>("company")
  await service.deleteCompanies(companyId)
})

export const createCompanyWorkflow = createWorkflow("create-company", (input: CreateCompanyInput) => {
  return new WorkflowResponse(createCompanyStep(input))
})
