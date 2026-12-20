import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { linkCustomerGroupsToCustomerWorkflow, updateCartWorkflow } from "@medusajs/medusa/core-flows"
import CompanyModuleService from "../../../../../../modules/company/service"

type AttachB2bCartBody = { customer_id?: string }

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const customerId = (req.body as AttachB2bCartBody).customer_id
  if (!customerId) throw new MedusaError(MedusaError.Types.INVALID_DATA, "customer_id is required")

  const companyService = req.scope.resolve<CompanyModuleService>("company")
  const company = await companyService.retrieveCompany(req.params.id)
  if (company.status !== "approved" || !["clinic", "pharmacy", "gym"].includes(company.price_tier)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Only approved companies with a configured B2B tier can be attached to a cart")
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const groupName = `B2B ${company.price_tier.charAt(0).toUpperCase()}${company.price_tier.slice(1)}`
  const { data: groups } = await query.graph({ entity: "customer_group", fields: ["id"], filters: { name: groupName } })
  const group = groups[0]
  if (!group) throw new MedusaError(MedusaError.Types.NOT_FOUND, "B2B customer group has not been seeded")

  await linkCustomerGroupsToCustomerWorkflow(req.scope).run({ input: { id: customerId, add: [group.id], remove: [] } })
  await updateCartWorkflow(req.scope).run({ input: {
    id: req.params.cart_id,
    customer_id: customerId,
    metadata: { b2b_company_id: company.id, b2b_price_tier: company.price_tier },
  } })

  res.status(200).json({ company_id: company.id, customer_id: customerId, cart_id: req.params.cart_id, customer_group_id: group.id, price_tier: company.price_tier })
}
