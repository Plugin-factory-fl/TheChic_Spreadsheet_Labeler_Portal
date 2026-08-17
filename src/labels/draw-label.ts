import type { PDFFont, PDFPage } from 'pdf-lib'
import { rgb } from 'pdf-lib'
import { drawCode128Barcode } from './barcode'
import type { LabelPayload } from './types'

const IN_TO_PT = 72
const BLACK = rgb(0, 0, 0)
const FONT_SIZE = 8
const LINE_GAP = 12

/**
 * Inner offsets from BridalLive's default 5160 PDF (LABEL EXAMPLE.pdf),
 * relative to the top-left label slot at (11.25pt, 684pt) on a 612×792pt page.
 *
 * Text is Helvetica 8pt, 12pt leading, left column at x+11.75, second
 * column at x+62.03. Barcode form is placed at (128.5, 685.73) scaled 0.95.
 */
const TEXT_X = 11.75
const COL2_X = 62.03
const FIRST_BASELINE = 56
const BARCODE_X = 117.25
const BAR_Y = 10.907
const BAR_H = 17.1
const BARCODE_W = 60.04
const ITEM_NO_Y = 3.307
const NAME_MAX = 101.5
const COL1_MAX = 46.28
const COL2_MAX = 53.22

export type LabelDrawFonts = {
  regular: PDFFont
}

export type LabelDrawBox = {
  xIn: number
  yIn: number
  widthIn: number
  heightIn: number
}

function fitText(font: PDFFont, value: string, maxWidth: number): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (font.widthOfTextAtSize(trimmed, FONT_SIZE) <= maxWidth) return trimmed
  let cut = trimmed
  while (cut.length > 1 && font.widthOfTextAtSize(`${cut}…`, FONT_SIZE) > maxWidth) {
    cut = cut.slice(0, -1)
  }
  return `${cut}…`
}

function drawLine(
  page: PDFPage,
  value: string,
  x: number,
  y: number,
  font: PDFFont,
  maxWidth: number,
): void {
  const text = fitText(font, value, maxWidth)
  if (!text) return
  page.drawText(text, {
    x,
    y,
    size: FONT_SIZE,
    font,
    color: BLACK,
  })
}

/**
 * BridalLive default Avery 5160 label:
 *
 * vendor item name                         [barcode]
 * item name                                   item #
 * dept          vendor
 * color
 * size          $price
 */
export function drawLabel(
  page: PDFPage,
  payload: LabelPayload,
  box: LabelDrawBox,
  fonts: LabelDrawFonts,
): void {
  const x = box.xIn * IN_TO_PT
  const y = box.yIn * IN_TO_PT
  const font = fonts.regular
  const left = x + TEXT_X
  const col2 = x + COL2_X
  const line1 = y + FIRST_BASELINE

  drawLine(page, payload.vendorItemName, left, line1, font, NAME_MAX)
  drawLine(page, payload.itemName, left, line1 - LINE_GAP, font, NAME_MAX)
  drawLine(page, payload.deptCode, left, line1 - LINE_GAP * 2, font, COL1_MAX)
  drawLine(page, payload.vendorCode, col2, line1 - LINE_GAP * 2, font, COL2_MAX)
  drawLine(page, payload.color, left, line1 - LINE_GAP * 3, font, NAME_MAX)
  drawLine(page, payload.size, left, line1 - LINE_GAP * 4, font, COL1_MAX)
  drawLine(page, payload.price, col2, line1 - LINE_GAP * 4, font, COL2_MAX)

  const barcodeX = x + BARCODE_X
  drawCode128Barcode(payload.barcodeValue || payload.itemNumber, {
    x: barcodeX,
    y: y + BAR_Y,
    width: BARCODE_W,
    height: BAR_H,
    quietModules: 0,
    fillRect: (rx, ry, rw, rh) => {
      page.drawRectangle({
        x: rx,
        y: ry,
        width: Math.max(0.35, rw),
        height: rh,
        color: BLACK,
      })
    },
  })

  const itemNo = payload.itemNumber.trim()
  if (itemNo) {
    const itemW = font.widthOfTextAtSize(itemNo, FONT_SIZE)
    page.drawText(itemNo, {
      x: barcodeX + (BARCODE_W - itemW) / 2,
      y: y + ITEM_NO_Y,
      size: FONT_SIZE,
      font,
      color: BLACK,
    })
  }
}
