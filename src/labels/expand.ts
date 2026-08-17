import { parseVariantColors } from '../spreadsheet/variants'
import type { InventoryRow } from '../spreadsheet/types'
import type { LabelPayload } from './types'

function formatMoney(amount: number | null): string {
  if (amount == null || Number.isNaN(amount)) return '$—'
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function rowToPayload(row: InventoryRow): LabelPayload {
  const itemNumber = row.itemNumber || row.itemName
  const retail = row.retailPrice
  const sale = row.salePrice != null && row.salePrice > 0 ? row.salePrice : null
  const msrp = formatMoney(retail)
  const salePrice = formatMoney(sale ?? retail)

  return {
    itemNumber,
    vendorCode: row.vendorCode,
    deptCode: row.deptCode,
    itemName: row.itemName,
    size: String(row.size || '—'),
    color: row.color || '—',
    msrp,
    salePrice,
    variantColors: parseVariantColors(row.description, row.longDescription, row.color),
    barcodeValue: itemNumber,
  }
}

export function expandSelectedRows(
  rows: InventoryRow[],
  copiesFromQty: boolean,
): LabelPayload[] {
  const out: LabelPayload[] = []
  for (const row of rows) {
    if (!row.selected) continue
    const payload = rowToPayload(row)
    const copies = copiesFromQty ? Math.max(1, row.quantity || 1) : 1
    for (let i = 0; i < copies; i++) out.push({ ...payload })
  }
  return out
}
