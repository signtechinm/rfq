import { model } from "@medusajs/framework/utils"

const Company = model.define("company", {
  id: model.id().primaryKey(),
  name: model.text(),
  contact_email: model.text().nullable(),
  status: model.text().default("pending"),
  country_code: model.text(),
  payment_terms_days: model.number().default(0),
  credit_limit: model.float().default(0),
  price_tier: model.text().default("standard"),
})

export default Company
