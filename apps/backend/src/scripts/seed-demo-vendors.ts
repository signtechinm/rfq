import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import VendorModuleService from "../modules/vendor/service"

const DEMO_VENDORS = [
  { name: "Anatolia Nutrition", contact_email: "vendors@anatolia.demo", commission_rate: 18, country_codes: "tr" },
  { name: "Gulf Health Trading", contact_email: "vendors@gulfhealth.demo", commission_rate: 20, country_codes: "ae" },
  { name: "European Essentials", contact_email: "vendors@european.demo", commission_rate: 15, country_codes: "tr,ae" },
  { name: "Wellness Labs Demo", contact_email: "vendors@wellnesslabs.demo", commission_rate: 17, country_codes: "tr,ae" },
  { name: "Curated Beauty Demo", contact_email: "vendors@beauty.demo", commission_rate: 22, country_codes: "ae" },
]

export default async function seedDemoVendors({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const vendorService = container.resolve<VendorModuleService>("vendor")
  const existing = await vendorService.listVendors({})
  const missing = DEMO_VENDORS.filter((vendor) => !existing.some((item) => item.name === vendor.name))
  if (missing.length) {
    await vendorService.createVendors(missing.map((vendor) => ({ ...vendor, status: "approved" })))
  }
  logger.info(`Demo vendor seed complete: ${missing.length} vendor(s) created`)
}
