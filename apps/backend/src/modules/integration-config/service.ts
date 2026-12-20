import { MedusaService } from "@medusajs/framework/utils"
import IntegrationConfig from "./models/integration-config"

class IntegrationConfigModuleService extends MedusaService({ IntegrationConfig }) {}

export default IntegrationConfigModuleService
