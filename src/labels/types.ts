export type LabelPayload = {
  itemNumber: string
  vendorCode: string
  deptCode: string
  itemName: string
  size: string
  color: string
  msrp: string
  salePrice: string
  variantColors: string[]
  barcodeValue: string
}

export type GridSlot = {
  row: number
  col: number
  index: number
}
