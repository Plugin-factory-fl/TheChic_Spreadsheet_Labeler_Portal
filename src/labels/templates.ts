/**
 * Avery 5160 / 8160 — US Letter, 30-up.
 *
 * Product size from Avery: 1" × 2-5/8", 3×10 on 8.5"×11".
 * @see https://www.avery.com/templates/5160
 *
 * Horizontal origin/pitch follow the physical sheet (and BridalLive's own
 * label PDF), not Word's rounded 0.1875" / 2.75" figures:
 *   left  = 0.15625" (11.25pt)
 *   pitch = 2.78125" (200.25pt)
 *
 * Confirmed against BridalLive "LABEL EXAMPLE.pdf":
 *   page 612×792pt, first-line baseline (23pt, 740pt), 8pt Helvetica,
 *   12pt leading, second column at x=73.28pt, barcode at (128.5pt, 685.73pt).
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
  marginLeftIn: 0.15625,
  horizontalPitchIn: 2.78125,
  verticalPitchIn: 1,
}

export const DEFAULT_SHEET = AVERY_5160
