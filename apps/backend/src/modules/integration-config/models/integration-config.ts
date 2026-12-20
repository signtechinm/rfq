import { model } from "@medusajs/framework/utils"

const IntegrationConfig = model.define("integration_config", {
  id: model.id().primaryKey(),
  category: model.text(),
  provider_name: model.text(),
  status: model.text().default("not_configured"),
  countries: model.text().nullable(),
  notes: model.text().nullable(),
})

export default IntegrationConfig
