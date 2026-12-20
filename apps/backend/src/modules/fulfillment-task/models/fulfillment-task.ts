import { model } from "@medusajs/framework/utils"

const FulfillmentTask = model.define("fulfillment_task", {
  id: model.id().primaryKey(),
  order_reference: model.text(),
  customer_name: model.text(),
  country_code: model.text(),
  vendor_name: model.text().nullable(),
  status: model.text().default("ready_to_pick"),
  notes: model.text().nullable(),
})

export default FulfillmentTask
