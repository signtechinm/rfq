import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import type { DetailWidgetProps, AdminProduct } from "@medusajs/framework/types"
import { useState } from "react"

const ProductCuration = ({ data }: DetailWidgetProps<AdminProduct>) => {
  const [submitting, setSubmitting] = useState(false)
  const metadata = (data.metadata ?? {}) as Record<string, string>
  const status = metadata.curation_status

  if (!status) return null

  const curate = async (action: "approve" | "reject") => {
    setSubmitting(true)
    try {
      const response = await fetch(`/admin/catalogue-curation/${data.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!response.ok) throw new Error("Unable to update curation status")
      window.location.reload()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Container className="space-y-4">
      <div>
        <Heading level="h2">Catalogue curation</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Status: {status}
        </Text>
      </div>
      <div className="space-y-1">
        <Text size="small">Vendor: {metadata.vendor_name ?? "Not assigned"}</Text>
        <Text size="small">Turkey registration: {metadata.turkey_registration_number ?? "Missing"}</Text>
        <Text size="small">UAE registration: {metadata.uae_registration_number ?? "Missing"}</Text>
      </div>
      {status === "pending" && (
        <div className="flex gap-2">
          <Button disabled={submitting} onClick={() => curate("approve")}>Approve and publish</Button>
          <Button disabled={submitting} variant="secondary" onClick={() => curate("reject")}>Reject</Button>
        </div>
      )}
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.side",
  id: "rami-product-curation",
})

export default ProductCuration
