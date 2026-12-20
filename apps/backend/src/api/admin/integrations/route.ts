import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import IntegrationConfigModuleService from "../../../modules/integration-config/service"
import { upsertIntegrationConfigWorkflow } from "../../../workflows/upsert-integration-config"

const categories = ["payment", "tax", "courier", "warehouse", "messaging"]
const statuses = ["not_configured", "credentials_pending", "sandbox_ready", "active"]

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<IntegrationConfigModuleService>("integration_config")
  res.status(200).json({ integrations: await service.listIntegrationConfigs({}, { order: { category: "ASC" } }) })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as { id?: string; category?: string; provider_name?: string; status?: string; countries?: string; notes?: string }
  if (!body.category || !categories.includes(body.category) || !body.provider_name?.trim() || !body.status || !statuses.includes(body.status)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Valid category, provider name and status are required")
  const { result: integration } = await upsertIntegrationConfigWorkflow(req.scope).run({ input: { id: body.id, category: body.category, provider_name: body.provider_name.trim(), status: body.status, countries: body.countries?.trim() || null, notes: body.notes?.trim() || null } })
  res.status(body.id ? 200 : 201).json({ integration })
}
