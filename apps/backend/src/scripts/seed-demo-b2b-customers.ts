import { createCustomersWorkflow, linkCustomerGroupsToCustomerWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import CompanyModuleService from "../modules/company/service"

const B2B_TIERS = new Set(["clinic", "pharmacy", "gym"])

const groupNameForTier = (tier: string) => `B2B ${tier.charAt(0).toUpperCase()}${tier.slice(1)}`

export default async function seedDemoB2bCustomers({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const companyService = container.resolve<CompanyModuleService>("company")
  const companies = await companyService.listCompanies({ status: "approved" })
  const eligibleCompanies = companies.filter((company) => company.contact_email && B2B_TIERS.has(company.price_tier))
  const { data: groups } = await query.graph({ entity: "customer_group", fields: ["id", "name"] })
  const { data: existingCustomers } = await query.graph({ entity: "customer", fields: ["id", "email"] })

  let created = 0
  let linked = 0
  for (const company of eligibleCompanies) {
    const email = company.contact_email!
    let customerId = existingCustomers.find((item) => item.email === email)?.id
    if (!customerId) {
      const [firstName, ...lastName] = company.name.split(" ")
      const { result } = await createCustomersWorkflow(container).run({ input: {
        customersData: [{ email, first_name: firstName, last_name: lastName.join(" ") || "Buyer", metadata: { demo_company_id: company.id, demo_only: true } }],
      } })
      customerId = result[0]?.id
      created++
    }
    const group = groups.find((item) => item.name === groupNameForTier(company.price_tier))
    if (group && customerId) {
      await linkCustomerGroupsToCustomerWorkflow(container).run({ input: { id: customerId, add: [group.id], remove: [] } })
      linked++
    }
  }
  logger.info(`Demo B2B customer seed complete: ${created} customer(s) created, ${linked} customer-group assignment(s) ensured`)
}
