import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

type CurationAction = "approve" | "reject"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const action = (req.body as { action?: CurationAction }).action
  if (action !== "approve" && action !== "reject") {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Action must be approve or reject")
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "metadata"],
    filters: { id: req.params.id },
  })
  const product = products[0]
  if (!product) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product not found")
  }

  const metadata = product.metadata ?? {}
  if (metadata.curation_status !== "pending") {
    throw new MedusaError(MedusaError.Types.CONFLICT, "Only pending products can be curated")
  }

  await updateProductsWorkflow(req.scope).run({
    input: {
      products: [{
        id: product.id,
        status: action === "approve" ? ProductStatus.PUBLISHED : ProductStatus.DRAFT,
        metadata: {
          ...metadata,
          curation_status: action === "approve" ? "approved" : "rejected",
          curated_at: new Date().toISOString(),
        },
      }],
    },
  })

  res.status(200).json({ id: product.id, action })
}
