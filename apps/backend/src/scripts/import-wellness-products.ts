/**
 * Imports validated wellness products as DRAFT products. Publishing remains a
 * separate curation decision, so an incomplete or unapproved file cannot make
 * products customer-visible.
 *
 * Run from apps/backend:
 * DATABASE_URL=postgres://rami:rami@localhost:5433/rami_commerce \
 * REDIS_URL=redis://localhost:6379 \
 * pnpm exec medusa exec ./src/scripts/import-wellness-products.ts <csv-path>
 */
import { readFile } from "node:fs/promises"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import { validateWellnessProductRow } from "../lib/wellness-product-schema"

function parseCsvLine(line: string) {
  const values: string[] = []
  let value = ""
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"'
        index += 1
      } else quoted = !quoted
    } else if (character === "," && !quoted) {
      values.push(value.trim())
      value = ""
    } else value += character
  }
  values.push(value.trim())
  return values
}

function parseCsv(text: string) {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/)
  const headers = parseCsvLine(headerLine)
  return lines.filter(Boolean).map((line) =>
    Object.fromEntries(parseCsvLine(line).map((value, index) => [headers[index], value]))
  )
}

export default async function importWellnessProducts({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const filePath = args[0]
  if (!filePath) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Provide a CSV path as the first argument")
  }

  const rows = parseCsv(await readFile(filePath, "utf8"))
  const errors = rows.flatMap((row, index) => validateWellnessProductRow(row, index + 2))
  if (errors.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `Import validation failed:\n${errors.join("\n")}`)
  }

  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["handle"],
  })
  const existingHandles = new Set(existingProducts.map((product) => product.handle))
  const productsToCreate = rows.filter((row) => !existingHandles.has(row.handle))
  if (!productsToCreate.length) {
    logger.info("No new wellness products to import")
    return
  }

  const { data: salesChannels } = await query.graph({ entity: "sales_channel", fields: ["id"] })
  const { data: shippingProfiles } = await query.graph({ entity: "shipping_profile", fields: ["id"] })
  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]
  if (!salesChannel || !shippingProfile) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Run Medusa migrations before importing products")
  }

  await createProductsWorkflow(container).run({
    input: {
      products: productsToCreate.map((row) => ({
        title: row.title_en,
        handle: row.handle,
        status: ProductStatus.DRAFT,
        shipping_profile_id: shippingProfile.id,
        options: [{ title: "Format", values: ["Standard"] }],
        variants: [{
          title: "Standard",
          sku: row.sku,
          options: { Format: "Standard" },
          prices: [
            { currency_code: "try", amount: Math.round(Number(row.price_try) * 100) },
            { currency_code: "aed", amount: Math.round(Number(row.price_aed) * 100) },
          ],
        }],
        sales_channels: [{ id: salesChannel.id }],
        metadata: {
          brand: row.brand,
          title_tr: row.title_tr,
          ingredients: row.ingredients,
          dose_per_serving: row.dose_per_serving,
          allergens: row.allergens,
          dietary_flags: row.dietary_flags,
          country_of_origin: row.country_of_origin,
          turkey_registration_number: row.turkey_registration_number,
          uae_registration_number: row.uae_registration_number,
          turkey_required_notice: row.turkey_required_notice,
          uae_required_notice: row.uae_required_notice,
          curation_status: "pending",
          vendor_name: row.vendor || "Unassigned demo vendor",
        },
      })),
    },
  })
  logger.info(`Imported ${productsToCreate.length} draft wellness product(s) for curation`)
}
