import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import CompanyModuleService from "../modules/company/service"

type UpdateCompanyInput = { id: string; status?: string; price_tier?: string }

const updateCompanyStep = createStep("update-company", async (input: UpdateCompanyInput, { container }) => {
  const service = container.resolve<CompanyModuleService>("company")
  const before = await service.retrieveCompany(input.id)
  const company = await service.updateCompanies(input)
  return new StepResponse(company, before)
}, async (before, { container }) => {
  if (!before) return
  const service = container.resolve<CompanyModuleService>("company")
  await service.updateCompanies(before)
})

export const updateCompanyWorkflow = createWorkflow("update-company", (input: UpdateCompanyInput) => {
  return new WorkflowResponse(updateCompanyStep(input))
})
