import { defineRouteConfig } from "@medusajs/admin-sdk"
import { FlyingBox } from "@medusajs/icons"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type FulfillmentTask = {
  id: string
  order_reference: string
  customer_name: string
  country_code: string
  vendor_name: string | null
  status: string
  notes: string | null
}

const statuses = ["ready_to_pick", "packed", "dispatched", "delivered", "exception"]

const FulfillmentTasksPage = () => {
  const [tasks, setTasks] = useState<FulfillmentTask[] | null>(null)
  const [error, setError] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    fetch("/admin/fulfillment-tasks")
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(({ fulfillment_tasks }) => setTasks(fulfillment_tasks))
      .catch(() => setError(true))
  }, [])

  const updateStatus = async (task: FulfillmentTask, status: string) => {
    setUpdatingId(task.id)
    setError(false)
    try {
      const response = await fetch(`/admin/fulfillment-tasks/${task.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error("Task update failed")
      const { fulfillment_task } = await response.json()
      setTasks((current) => current?.map((item) => item.id === task.id ? fulfillment_task : item) ?? null)
    } catch {
      setError(true)
    } finally {
      setUpdatingId(null)
    }
  }

  return <div className="flex flex-col gap-y-4 p-6">
    <div><Heading level="h1">Fulfilment queue</Heading><Text size="small" className="text-ui-fg-subtle">Manual demo operations queue. Carrier labels and tracking are enabled after courier integration.</Text></div>
    {error && <Text className="text-ui-fg-error">Unable to load or update fulfilment tasks.</Text>}
    {!tasks && !error && <Text>Loading fulfilment tasks…</Text>}
    {tasks && <Container className="divide-y p-0">
      {tasks.map((task) => <div key={task.id} className="grid grid-cols-1 gap-2 p-4 md:grid-cols-6 md:items-center">
        <div><Text weight="plus">{task.order_reference}</Text><Text size="small" className="text-ui-fg-subtle">{task.customer_name}</Text></div>
        <Text size="small">{task.vendor_name || "Internal stock"}</Text>
        <Text size="small" className="uppercase">{task.country_code}</Text>
        <Text size="small" className="capitalize">{task.status.replaceAll("_", " ")}</Text>
        <Text size="small" className="text-ui-fg-subtle">{task.notes || "—"}</Text>
        <select aria-label={`Status for ${task.order_reference}`} value={task.status} disabled={updatingId === task.id} onChange={(event) => updateStatus(task, event.target.value)} className="rounded border p-2 text-sm">
          {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
        </select>
      </div>)}
      {tasks.length === 0 && <Text className="p-4 text-ui-fg-subtle">No fulfilment tasks have been created.</Text>}
    </Container>}
  </div>
}

export const config = defineRouteConfig({ label: "Fulfilment queue", icon: FlyingBox })
export default FulfillmentTasksPage
