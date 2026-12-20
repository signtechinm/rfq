import { model } from "@medusajs/framework/utils"

const SubscriptionPlan = model.define("subscription_plan", {
  id: model.id().primaryKey(),
  name: model.text(),
  interval_days: model.number(),
  discount_percent: model.float().default(0),
  status: model.text().default("active"),
  eligible_country_codes: model.text().nullable(),
})

export default SubscriptionPlan
