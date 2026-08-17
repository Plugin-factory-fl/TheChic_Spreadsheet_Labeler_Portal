export type InventoryRow = {
  id: number
  itemNumber: string
  vendorCode: string
  deptCode: string
  itemName: string
  description: string
  longDescription: string
  vendorItemName: string
  color: string
  size: string
  quantity: number
  retailPrice: number | null
  salePrice: number | null
  selected: boolean
}

export type ColumnKey =
  | 'itemNumber'
  | 'vendorCode'
  | 'deptCode'
  | 'itemName'
  | 'description'
  | 'longDescription'
  | 'vendorItemName'
  | 'color'
  | 'size'
  | 'quantity'
  | 'retailPrice'
  | 'salePrice'

export type ColumnMap = Partial<Record<ColumnKey, number>>

export type ParseResult = {
  fileName: string
  sheetName: string
  headerRow: number
  mapped: ColumnMap
  rows: InventoryRow[]
  skippedRows: number
}
