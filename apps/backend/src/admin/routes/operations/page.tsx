import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChartBar } from "@medusajs/icons"
import { Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Summary = Record<string, Record<string, number>>

const OperationsPage = () => {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch("/admin/operations-summary")
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(setSummary)
      .catch(() => setError(true))
  }, [])

  return (
    <div className="flex flex-col gap-y-4 p-6">
      <div>
        <Heading level="h1">Operations summary</Heading>
        <Text size="small" className="text-ui-fg-subtle">Live backend workload counts for the local commerce operation.</Text>
      </div>
      {error && <Text className="text-ui-fg-error">Unable to load operations summary.</Text>}
      {!summary && !error && <Text>Loading summary…</Text>}
      {summary && <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(summary).map(([area, values]) => <Container key={area} className="space-y-2">
          <Heading level="h2" className="capitalize">{area.replaceAll("_", " ")}</Heading>
          {Object.entries(values).map(([label, value]) => <div key={label} className="flex justify-between"><Text size="small" className="capitalize">{label.replaceAll("_", " ")}</Text><Text size="small" weight="plus">{value}</Text></div>)}
        </Container>)}
      </div>}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Operations", icon: ChartBar })
export default OperationsPage
