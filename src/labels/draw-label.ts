import type { PDFPage } from 'pdf-lib'
import { rgb } from 'pdf-lib'
import { drawCode128Barcode } from './barcode'
import type { LabelPayload } from './types'

const IN_TO_PT = 72
const BLACK = rgb(0.08, 0.08, 0.1)
const MUTED = rgb(0.35, 0.32, 0.38)

export type LabelDrawFonts = {
  regular: Awaited<ReturnType<import('pdf-lib').PDFDocument['embedFont']>>
  bold: Awaited<ReturnType<import('pdf-lib').PDFDocument['embedFont']>>
}

export type LabelDrawBox = {
  xIn: number
  yIn: number
  widthIn: number
  heightIn: number
}

function boxToPt(box: LabelDrawBox) {
  return {
    x: box.xIn * IN_TO_PT,
    y: box.yIn * IN_TO_PT,
    w: box.widthIn * IN_TO_PT,
    h: box.heightIn * IN_TO_PT,
  }
}

function wrapWords(
  text: string,
  font: LabelDrawFonts['regular'],
  size: number,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next
      continue
    }
    if (current) lines.push(current)
    current = word
    if (lines.length >= maxLines) break
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1]!
    lines[maxLines - 1] = `${last.replace(/\s+\S*$/, '')}…`.trim()
  }
  return lines
}

/**
 * Stock Avery 5160 layout from BridalLive Helper, filled with BridalLive
 * product-tag fields (vendor, department, item name, prices, size/color, barcode).
 *
 * TL variants + vendor/dept · ML MSRP (struck) · BL sale price
 * TR size/color · MR barcode · BR item #
 */
export function drawLabel(
  page: PDFPage,
  payload: LabelPayload,
  box: LabelDrawBox,
  fonts: LabelDrawFonts,
): void {
  const { x, y, w, h } = boxToPt(box)
  const pad = 3.5
  const midX = x + w * 0.52
  const rightW = w - (midX - x) - pad

  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    borderColor: rgb(0.7, 0.68, 0.72),
    borderWidth: 0.4,
  })

  const variantText =
    payload.variantColors.length > 0 ? payload.variantColors.join(' ') : payload.color
  const variantSize = 5.5
  const variantLines = wrapWords(variantText, fonts.regular, variantSize, midX - x - pad * 2, 2)
  let variantY = y + h - pad - variantSize
  for (const line of variantLines) {
    page.drawText(line, {
      x: x + pad,
      y: variantY,
      size: variantSize,
      font: fonts.regular,
      color: BLACK,
    })
    variantY -= variantSize + 1.2
  }

  const meta = [payload.vendorCode, payload.deptCode, payload.itemName]
    .filter((part) => part && part !== payload.itemNumber)
    .join(' · ')
  if (meta) {
    const metaSize = 5
    const metaLines = wrapWords(meta, fonts.regular, metaSize, midX - x - pad * 2, 1)
    for (const line of metaLines) {
      page.drawText(line, {
        x: x + pad,
        y: variantY,
        size: metaSize,
        font: fonts.regular,
        color: MUTED,
      })
    }
  }

  const msrp = payload.msrp
  const msrpSize = 7
  const msrpY = y + h * 0.38
  page.drawText(msrp, {
    x: x + pad,
    y: msrpY,
    size: msrpSize,
    font: fonts.regular,
    color: MUTED,
  })
  const msrpW = fonts.regular.widthOfTextAtSize(msrp, msrpSize)
  page.drawLine({
    start: { x: x + pad - 0.5, y: msrpY + msrpSize * 0.35 },
    end: { x: x + pad + msrpW + 0.5, y: msrpY + msrpSize * 0.35 },
    thickness: 0.7,
    color: MUTED,
  })

  const saleSize = 10
  page.drawText(payload.salePrice, {
    x: x + pad,
    y: y + pad + 2,
    size: saleSize,
    font: fonts.bold,
    color: BLACK,
  })

  const boxPad = 2
  const sizeColorBoxW = Math.min(rightW, 58)
  const sizeColorBoxH = 22
  const sizeColorBoxX = x + w - pad - sizeColorBoxW
  const sizeColorBoxY = y + h - pad - sizeColorBoxH
  page.drawRectangle({
    x: sizeColorBoxX,
    y: sizeColorBoxY,
    width: sizeColorBoxW,
    height: sizeColorBoxH,
    borderColor: BLACK,
    borderWidth: 0.6,
  })
  page.drawText(payload.size || '—', {
    x: sizeColorBoxX + boxPad,
    y: sizeColorBoxY + sizeColorBoxH - 9,
    size: 7,
    font: fonts.bold,
    color: BLACK,
    maxWidth: sizeColorBoxW - boxPad * 2,
  })
  page.drawText(payload.color || '—', {
    x: sizeColorBoxX + boxPad,
    y: sizeColorBoxY + 3.5,
    size: 5.5,
    font: fonts.regular,
    color: BLACK,
    maxWidth: sizeColorBoxW - boxPad * 2,
  })

  const barcodeH = 18
  const barcodeY = y + h * 0.26
  const barcodeX = midX
  const barcodeW = x + w - pad - barcodeX
  drawCode128Barcode(payload.barcodeValue || payload.itemNumber, {
    x: barcodeX,
    y: barcodeY,
    width: barcodeW,
    height: barcodeH,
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

  const itemLabel = `Item # ${payload.itemNumber}`
  const itemSize = 6
  const itemW = fonts.regular.widthOfTextAtSize(itemLabel, itemSize)
  page.drawText(itemLabel, {
    x: Math.max(midX, x + w - pad - itemW),
    y: y + pad + 2,
    size: itemSize,
    font: fonts.regular,
    color: BLACK,
  })
}
