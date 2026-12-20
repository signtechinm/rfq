import { Module } from "@medusajs/framework/utils"
import FulfillmentTaskModuleService from "./service"

export default Module("fulfillment_task", { service: FulfillmentTaskModuleService })
