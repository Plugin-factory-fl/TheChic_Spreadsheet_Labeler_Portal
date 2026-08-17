/**
 * Avery 5160 / 8160 — US Letter, 30-up.
 *
 * @see https://www.avery.com/templates/5160
 *
 * Canonical Word / Adobe 5160 sheet:
 *   label 2.625" × 1", 3×10, 0.5" top, 0.1875" left, 2.75" horizontal pitch.
 *
 * Slot 1,1 content is copied from BridalLive’s own 5160 PDF
 * (BRIDALLIVE LABEL.pdf): first baseline (23, 740), 8pt Helvetica.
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
  averyProductNumbers: ['5160', '8160', '5260', '8460', '18160', '18660', '5660'],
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
