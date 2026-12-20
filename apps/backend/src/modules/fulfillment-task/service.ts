import { MedusaService } from "@medusajs/framework/utils"
import FulfillmentTask from "./models/fulfillment-task"

class FulfillmentTaskModuleService extends MedusaService({ FulfillmentTask }) {}

export default FulfillmentTaskModuleService
