import { model } from "@medusajs/framework/utils"

const Vendor = model.define("vendor", {
  id: model.id().primaryKey(),
  name: model.text(),
  contact_email: model.text().nullable(),
  status: model.text().default("pending"),
  commission_rate: model.float().default(0),
  country_codes: model.text().nullable(),
})

export default Vendor
