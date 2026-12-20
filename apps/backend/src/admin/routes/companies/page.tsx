import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Buildings } from "@medusajs/icons"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Company = {
  id: string
  name: string
  contact_email: string | null
  country_code: string
  payment_terms_days: number
  credit_limit: number
  price_tier: string
  status: string
}

const CompaniesPage = () => {
  const [companies, setCompanies] = useState<Company[] | null>(null)
  const [error, setError] = useState(false)
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  useEffect(() => {
    fetch("/admin/companies")
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(({ companies }) => setCompanies(companies))
      .catch(() => setError(true))
  }, [])

  const review = async (company: Company, action: "approve" | "reject") => {
    setReviewingId(company.id)
    setError(false)
    try {
      const response = await fetch(`/admin/companies/${company.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!response.ok) throw new Error("Company review failed")
      const { company: updatedCompany } = await response.json()
      setCompanies((current) => current?.map((item) => item.id === company.id ? updatedCompany : item) ?? null)
    } catch {
      setError(true)
    } finally {
      setReviewingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-y-4 p-6">
      <div>
        <Heading level="h1">B2B companies</Heading>
        <Text size="small" className="text-ui-fg-subtle">Approved companies can be assigned their configured B2B price tier.</Text>
      </div>
      {error && <Text className="text-ui-fg-error">Unable to load B2B companies.</Text>}
      {!companies && !error && <Text>Loading B2B companies…</Text>}
      {companies && <Container className="divide-y p-0">
        {companies.map((company) => <div key={company.id} className="grid grid-cols-1 gap-1 p-4 md:grid-cols-6 md:items-center">
          <div><Text weight="plus">{company.name}</Text><Text size="small" className="text-ui-fg-subtle">{company.contact_email || "No contact email"}</Text></div>
          <Text size="small" className="uppercase">{company.country_code}</Text>
          <Text size="small" className="capitalize">{company.price_tier}</Text>
          <Text size="small">{company.payment_terms_days} day terms · {company.credit_limit} limit</Text>
          <Text size="small" className="capitalize">{company.status}</Text>
          {company.status === "pending" && <div className="flex gap-2">
            <Button size="small" isLoading={reviewingId === company.id} onClick={() => review(company, "approve")}>Approve</Button>
            <Button size="small" variant="secondary" disabled={reviewingId === company.id} onClick={() => review(company, "reject")}>Reject</Button>
          </div>}
        </div>)}
        {companies.length === 0 && <Text className="p-4 text-ui-fg-subtle">No B2B companies have been created.</Text>}
      </Container>}
    </div>
  )
}

export const config = defineRouteConfig({ label: "B2B companies", icon: Buildings })
export default CompaniesPage
