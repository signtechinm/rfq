import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import VendorModuleService from "../../../modules/vendor/service"
import CompanyModuleService from "../../../modules/company/service"
import SubscriptionPlanModuleService from "../../../modules/subscription-plan/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const vendorService = req.scope.resolve<VendorModuleService>("vendor")
  const companyService = req.scope.resolve<CompanyModuleService>("company")
  const planService = req.scope.resolve<SubscriptionPlanModuleService>("subscription_plan")

  const [{ data: products }, { data: orders }, vendors, companies, plans] = await Promise.all([
    query.graph({ entity: "product", fields: ["id", "status", "metadata"] }),
    query.graph({ entity: "order", fields: ["id", "status", "fulfillments.id", "payment_collections.status"] }),
    vendorService.listVendors({}),
    companyService.listCompanies({}),
    planService.listSubscriptionPlans({}),
  ])

  res.status(200).json({
    products: {
      total: products.length,
      pending_curation: products.filter((product) => product.metadata?.curation_status === "pending").length,
      published: products.filter((product) => product.status === "published").length,
    },
    orders: {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      unfulfilled: orders.filter((order) => !order.fulfillments?.length).length,
      awaiting_payment: orders.filter((order) => order.payment_collections?.some((collection) => collection?.status === "not_paid")).length,
    },
    vendors: { total: vendors.length, pending: vendors.filter((vendor) => vendor.status === "pending").length },
    companies: { total: companies.length, pending: companies.filter((company) => company.status === "pending").length },
    subscription_plans: { total: plans.length, active: plans.filter((plan) => plan.status === "active").length },
  })
}
