import { Module } from "@medusajs/framework/utils"
import IntegrationConfigModuleService from "./service"

export default Module("integration_config", { service: IntegrationConfigModuleService })
