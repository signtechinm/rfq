import { MedusaService } from "@medusajs/framework/utils"
import Company from "./models/company"

class CompanyModuleService extends MedusaService({ Company }) {}

export default CompanyModuleService
