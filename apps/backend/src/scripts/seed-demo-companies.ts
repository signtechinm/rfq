import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import CompanyModuleService from "../modules/company/service"

const DEMO_COMPANIES = [
  { name: "Istanbul Wellness Clinic", contact_email: "orders@istanbulclinic.demo", country_code: "tr", payment_terms_days: 30, credit_limit: 25000, price_tier: "clinic" },
  { name: "Bosporus Pharmacy Group", contact_email: "buying@bosporuspharmacy.demo", country_code: "tr", payment_terms_days: 14, credit_limit: 15000, price_tier: "pharmacy" },
  { name: "Dubai Longevity Centre", contact_email: "orders@dubailongevity.demo", country_code: "ae", payment_terms_days: 30, credit_limit: 30000, price_tier: "clinic" },
  { name: "Abu Dhabi Fitness Collective", contact_email: "buying@adfitness.demo", country_code: "ae", payment_terms_days: 0, credit_limit: 5000, price_tier: "gym" },
]

export default async function seedDemoCompanies({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<CompanyModuleService>("company")
  const existing = await service.listCompanies({})
  const missing = DEMO_COMPANIES.filter((company) => !existing.some((item) => item.name === company.name))
  if (missing.length) await service.createCompanies(missing.map((company) => ({ ...company, status: "approved" })))
  logger.info(`Demo company seed complete: ${missing.length} company account(s) created`)
}
