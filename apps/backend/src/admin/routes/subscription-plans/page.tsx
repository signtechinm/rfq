import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Calendar } from "@medusajs/icons"
import { Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type SubscriptionPlan = {
  id: string
  name: string
  interval_days: number
  discount_percent: number
  eligible_country_codes: string | null
  status: string
}

const SubscriptionPlansPage = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch("/admin/subscription-plans")
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(({ plans }) => setPlans(plans))
      .catch(() => setError(true))
  }, [])

  return (
    <div className="flex flex-col gap-y-4 p-6">
      <div>
        <Heading level="h1">Subscription plans</Heading>
        <Text size="small" className="text-ui-fg-subtle">Configured offer rules only; recurring payment execution requires the selected payment provider.</Text>
      </div>
      {error && <Text className="text-ui-fg-error">Unable to load subscription plans.</Text>}
      {!plans && !error && <Text>Loading subscription plans…</Text>}
      {plans && <Container className="divide-y p-0">
        {plans.map((plan) => <div key={plan.id} className="grid grid-cols-1 gap-1 p-4 md:grid-cols-5 md:items-center">
          <Text weight="plus">{plan.name}</Text>
          <Text size="small">Every {plan.interval_days} days</Text>
          <Text size="small">{plan.discount_percent}% discount</Text>
          <Text size="small">{plan.eligible_country_codes?.toUpperCase() || "All configured markets"}</Text>
          <Text size="small" className="capitalize">{plan.status}</Text>
        </div>)}
        {plans.length === 0 && <Text className="p-4 text-ui-fg-subtle">No subscription plans have been created.</Text>}
      </Container>}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Subscription plans", icon: Calendar })
export default SubscriptionPlansPage
