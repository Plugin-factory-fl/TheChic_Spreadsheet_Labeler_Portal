import type { InventoryRow } from '../spreadsheet/types'
import type { LabelPayload } from './types'

function formatMoney(amount: number | null): string {
  if (amount == null || Number.isNaN(amount)) return ''
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function sellingPrice(row: InventoryRow): number | null {
  if (row.salePrice != null && row.salePrice > 0) return row.salePrice
  if (row.retailPrice != null && row.retailPrice > 0) return row.retailPrice
  return row.retailPrice ?? row.salePrice
}

export function rowToPayload(row: InventoryRow): LabelPayload {
  const itemNumber = row.itemNumber || row.itemName
  const sale = sellingPrice(row)
  const retail = row.retailPrice
  const showOrig =
    retail != null &&
    retail > 0 &&
    sale != null &&
    Math.abs(retail - sale) > 0.001

  return {
    itemName: row.itemName || row.vendorItemName || itemNumber,
    deptCode: row.deptCode,
    vendorCode: row.vendorCode,
    color: row.color,
    size: row.size,
    salePrice: formatMoney(sale),
    origPrice: showOrig ? `orig:${formatMoney(retail)}` : '',
    itemNumber,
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
