/**
 * Avery 5160 / 8160 — US Letter, 30-up address labels.
 * @see https://www.avery.com/templates/5160
 */
export type AverySheetSpec = {
  id: string
  name: string
  averyProductNumbers: string[]
  pageWidthIn: number
  pageHeightIn: number
  columns: number
  rows: number
  labelWidthIn: number
  labelHeightIn: number
  marginTopIn: number
  marginLeftIn: number
  horizontalPitchIn: number
  verticalPitchIn: number
}

export const AVERY_5160: AverySheetSpec = {
  id: 'avery-5160',
  name: 'Avery 5160 / 8160 (30-up)',
  averyProductNumbers: ['5160', '8160', '5260', '8460'],
  pageWidthIn: 8.5,
  pageHeightIn: 11,
  columns: 3,
  rows: 10,
  labelWidthIn: 2.625,
  labelHeightIn: 1,
  marginTopIn: 0.5,
  marginLeftIn: 0.1875,
  horizontalPitchIn: 2.75,
  verticalPitchIn: 1,
}

export const DEFAULT_SHEET = AVERY_5160
