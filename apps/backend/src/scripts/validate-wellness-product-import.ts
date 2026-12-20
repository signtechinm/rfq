/**
 * Validates a Phase 1 wellness catalogue CSV before import. It performs no
 * writes. Usage: pnpm exec medusa exec ./src/scripts/validate-wellness-product-import.ts <csv-path>
 */
import { readFile } from "node:fs/promises"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"
import {
  WELLNESS_PRODUCT_REQUIRED_COLUMNS,
  validateWellnessProductRow,
} from "../lib/wellness-product-schema"

function parseCsv(text: string) {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/)
  const headers = headerLine.split(",").map((value) => value.trim())
  return lines.filter(Boolean).map((line) =>
    Object.fromEntries(line.split(",").map((value, index) => [headers[index], value.trim()]))
  )
}

export default async function validateWellnessProductImport({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const filePath = args[0]
  if (!filePath) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Provide a CSV path as the first argument"
    )
  }

  const rows = parseCsv(await readFile(filePath, "utf8"))
  const headerErrors = WELLNESS_PRODUCT_REQUIRED_COLUMNS.filter(
    (column) => !rows[0] || !(column in rows[0])
  )
  const errors = headerErrors.map((column) => `Missing required column "${column}"`)
  rows.forEach((row, index) => errors.push(...validateWellnessProductRow(row, index + 2)))

  if (errors.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Import validation failed:\n${errors.join("\n")}`
    )
  }
  logger.info(`Validated ${rows.length} wellness product row(s) successfully`)
}
