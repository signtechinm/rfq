import { defineRouteConfig } from "@medusajs/admin-sdk"
import { BuildingStorefront } from "@medusajs/icons"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Vendor = {
  id: string
  name: string
  contact_email: string | null
  commission_rate: number
  country_codes: string | null
  status: string
}

const VendorsPage = () => {
  const [vendors, setVendors] = useState<Vendor[] | null>(null)
  const [error, setError] = useState(false)
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  useEffect(() => {
    fetch("/admin/vendors")
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(({ vendors }) => setVendors(vendors))
      .catch(() => setError(true))
  }, [])

  const review = async (vendor: Vendor, action: "approve" | "reject") => {
    setReviewingId(vendor.id)
    setError(false)
    try {
      const response = await fetch(`/admin/vendors/${vendor.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!response.ok) throw new Error("Vendor review failed")
      const { vendor: updatedVendor } = await response.json()
      setVendors((current) => current?.map((item) => item.id === vendor.id ? updatedVendor : item) ?? null)
    } catch {
      setError(true)
    } finally {
      setReviewingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-y-4 p-6">
      <div>
        <Heading level="h1">Vendors</Heading>
        <Text size="small" className="text-ui-fg-subtle">Marketplace vendors currently registered for the local operation.</Text>
      </div>
      {error && <Text className="text-ui-fg-error">Unable to load vendors.</Text>}
      {!vendors && !error && <Text>Loading vendors…</Text>}
      {vendors && <Container className="divide-y p-0">
        {vendors.map((vendor) => <div key={vendor.id} className="grid grid-cols-1 gap-1 p-4 md:grid-cols-6 md:items-center">
          <Text weight="plus">{vendor.name}</Text>
          <Text size="small" className="text-ui-fg-subtle">{vendor.contact_email || "No contact email"}</Text>
          <Text size="small">{vendor.country_codes?.toUpperCase() || "No markets"}</Text>
          <Text size="small">{vendor.commission_rate}% commission</Text>
          <Text size="small" className="capitalize">{vendor.status}</Text>
          {vendor.status === "pending" && <div className="flex gap-2">
            <Button size="small" isLoading={reviewingId === vendor.id} onClick={() => review(vendor, "approve")}>Approve</Button>
            <Button size="small" variant="secondary" disabled={reviewingId === vendor.id} onClick={() => review(vendor, "reject")}>Reject</Button>
          </div>}
        </div>)}
        {vendors.length === 0 && <Text className="p-4 text-ui-fg-subtle">No vendors have been created.</Text>}
      </Container>}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Vendors", icon: BuildingStorefront })
export default VendorsPage
