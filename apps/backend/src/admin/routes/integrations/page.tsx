import { defineRouteConfig } from "@medusajs/admin-sdk"
import { CogSixTooth } from "@medusajs/icons"
import { Button, Container, Heading, Input, Label, Select, Text, Textarea } from "@medusajs/ui"
import { FormEvent, useEffect, useState } from "react"

type Integration = { id: string; category: string; provider_name: string; status: string; countries: string | null; notes: string | null }
const statuses = ["not_configured", "credentials_pending", "sandbox_ready", "active"]

const IntegrationsPage = () => {
  const [items, setItems] = useState<Integration[]>([])
  const [error, setError] = useState(false)
  const load = () => fetch("/admin/integrations").then((r) => r.ok ? r.json() : Promise.reject()).then(({ integrations }) => setItems(integrations)).catch(() => setError(true))
  useEffect(() => { load() }, [])
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget)
    const response = await fetch("/admin/integrations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) })
    if (!response.ok) return setError(true)
    event.currentTarget.reset(); setError(false); load()
  }
  return <div className="flex flex-col gap-y-4 p-6"><div><Heading level="h1">Integrations</Heading><Text size="small" className="text-ui-fg-subtle">Record provider choices and readiness. Store credentials only in environment variables, never here.</Text></div>{error && <Text className="text-ui-fg-error">Unable to save integration configuration.</Text>}<Container><form onSubmit={save} className="grid gap-3 md:grid-cols-2"><div><Label>Category</Label><Select name="category" defaultValue="payment"><Select.Trigger><Select.Value /></Select.Trigger><Select.Content>{["payment","tax","courier","warehouse","messaging"].map((item) => <Select.Item key={item} value={item}>{item}</Select.Item>)}</Select.Content></Select></div><div><Label>Provider name</Label><Input name="provider_name" required placeholder="e.g. provider under review" /></div><div><Label>Status</Label><Select name="status" defaultValue="not_configured"><Select.Trigger><Select.Value /></Select.Trigger><Select.Content>{statuses.map((item) => <Select.Item key={item} value={item}>{item.replaceAll("_", " ")}</Select.Item>)}</Select.Content></Select></div><div><Label>Countries</Label><Input name="countries" placeholder="tr,ae" /></div><div className="md:col-span-2"><Label>Implementation notes</Label><Textarea name="notes" placeholder="Sandbox account owner, callback requirements, and environment-variable names. Do not enter secrets." /></div><Button type="submit">Save integration plan</Button></form></Container><Container className="divide-y p-0">{items.map((item) => <div key={item.id} className="grid gap-1 p-4 md:grid-cols-4"><Text weight="plus" className="capitalize">{item.category}</Text><Text>{item.provider_name}</Text><Text className="capitalize">{item.status.replaceAll("_", " ")}</Text><Text size="small" className="text-ui-fg-subtle">{item.countries || "—"} {item.notes ? `· ${item.notes}` : ""}</Text></div>)}{items.length === 0 && <Text className="p-4 text-ui-fg-subtle">No provider choices recorded yet.</Text>}</Container></div>
}
export const config = defineRouteConfig({ label: "Integrations", icon: CogSixTooth })
export default IntegrationsPage
