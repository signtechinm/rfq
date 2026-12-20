export const WELLNESS_PRODUCT_REQUIRED_COLUMNS = [
  "handle",
  "title_en",
  "title_tr",
  "brand",
  "sku",
  "price_try",
  "price_aed",
  "ingredients",
  "dose_per_serving",
  "allergens",
  "dietary_flags",
  "country_of_origin",
  "turkey_registration_number",
  "uae_registration_number",
  "turkey_required_notice",
  "uae_required_notice",
] as const

export type WellnessProductRow = Record<
  (typeof WELLNESS_PRODUCT_REQUIRED_COLUMNS)[number],
  string
>

export function validateWellnessProductRow(
  row: Record<string, string>,
  rowNumber: number
) {
  const missing = WELLNESS_PRODUCT_REQUIRED_COLUMNS.filter(
    (column) => !row[column]?.trim()
  )
  const errors = missing.map(
    (column) => `Row ${rowNumber}: missing required value "${column}"`
  )

  for (const column of ["price_try", "price_aed"] as const) {
    if (row[column] && (!Number.isFinite(Number(row[column])) || Number(row[column]) <= 0)) {
      errors.push(`Row ${rowNumber}: "${column}" must be a positive number`)
    }
  }

  if (row.turkey_required_notice && !row.turkey_required_notice.includes("İlaç değildir")) {
    errors.push(`Row ${rowNumber}: Turkey notice must state "İlaç değildir"`)
  }

  return errors
}
