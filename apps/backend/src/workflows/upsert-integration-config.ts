import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import IntegrationConfigModuleService from "../modules/integration-config/service"

type Input = { id?: string; category: string; provider_name: string; status: string; countries?: string | null; notes?: string | null }
type CompensationInput = { id: string; before?: Input }

const upsertIntegrationConfigStep = createStep<Input, unknown, CompensationInput>("upsert-integration-config", async (input, { container }) => {
  const service = container.resolve<IntegrationConfigModuleService>("integration_config")
  if (input.id) {
    const before = await service.retrieveIntegrationConfig(input.id)
    const config = await service.updateIntegrationConfigs(input)
    return new StepResponse(config, { id: input.id, before })
  }
  const config = await service.createIntegrationConfigs(input)
  return new StepResponse(config, { id: config.id })
}, async (data, { container }) => {
  if (!data) return
  const service = container.resolve<IntegrationConfigModuleService>("integration_config")
  if (data.before) await service.updateIntegrationConfigs(data.before)
  else await service.deleteIntegrationConfigs(data.id)
})

export const upsertIntegrationConfigWorkflow = createWorkflow("upsert-integration-config", (input: Input) => new WorkflowResponse(upsertIntegrationConfigStep(input)))
