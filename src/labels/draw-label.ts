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

function drawFitted(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  size: number,
  font: LabelDrawFonts['regular'],
  maxWidth: number,
): void {
  if (!text) return
  page.drawText(text, {
    x,
    y,
    size,
    font,
    color: BLACK,
    maxWidth,
  })
}

/**
 * Avery 5160 stock layout (2.625" wide × 1" tall, portrait Letter sheet):
 * TL vendor + dept, then color variants
 * ML original retail (struck, only when it differs from sale)
 * BL sale price
 * TR size / this item's color
 * MR barcode of Item #
 * BR Item #
 */
export function drawLabel(
  page: PDFPage,
  payload: LabelPayload,
  box: LabelDrawBox,
  fonts: LabelDrawFonts,
): void {
  const { x, y, w, h } = boxToPt(box)
  const pad = 4
  const midX = x + w * 0.5
  const leftW = midX - x - pad
  const rightW = x + w - pad - midX

  const idLine = [payload.vendorCode, payload.deptCode].filter(Boolean).join('  ')
  const variantText =
    payload.variantColors.length > 0 ? payload.variantColors.join(', ') : payload.color
  const topLines = wrapWords(
    [idLine, variantText].filter((line) => line && line !== '—').join(' · '),
    fonts.regular,
    6,
    leftW,
    2,
  )
  let topY = y + h - pad - 6
  for (const line of topLines) {
    page.drawText(line, {
      x: x + pad,
      y: topY,
      size: 6,
      font: fonts.regular,
      color: BLACK,
    })
    topY -= 8
  }

  const showOrig = Boolean(
    payload.msrp &&
      payload.salePrice &&
      payload.msrp !== '$—' &&
      payload.msrp !== payload.salePrice,
  )
  if (showOrig) {
    const msrpSize = 7
    const msrpY = y + 22
    const orig = payload.msrp
    page.drawText(orig, {
      x: x + pad,
      y: msrpY,
      size: msrpSize,
      font: fonts.regular,
      color: MUTED,
    })
    const msrpW = fonts.regular.widthOfTextAtSize(orig, msrpSize)
    page.drawLine({
      start: { x: x + pad - 0.5, y: msrpY + msrpSize * 0.35 },
      end: { x: x + pad + msrpW + 0.5, y: msrpY + msrpSize * 0.35 },
      thickness: 0.7,
      color: MUTED,
    })
  }

  page.drawText(payload.salePrice, {
    x: x + pad,
    y: y + pad + 2,
    size: 11,
    font: fonts.bold,
    color: BLACK,
  })

  const boxW = Math.min(rightW, 60)
  const boxH = 22
  const boxX = x + w - pad - boxW
  const boxY = y + h - pad - boxH
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: boxW,
    height: boxH,
    borderColor: BLACK,
    borderWidth: 0.7,
  })
  drawFitted(page, payload.size || '—', boxX + 3, boxY + boxH - 10, 8, fonts.bold, boxW - 6)
  drawFitted(page, payload.color || '—', boxX + 3, boxY + 4, 6, fonts.regular, boxW - 6)

  const barcodeH = 16
  const barcodeY = y + 16
  drawCode128Barcode(payload.barcodeValue, {
    x: midX,
    y: barcodeY,
    width: rightW,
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
  const itemSize = 6.5
  const itemW = fonts.regular.widthOfTextAtSize(itemLabel, itemSize)
  page.drawText(itemLabel, {
    x: Math.max(midX, x + w - pad - itemW),
    y: y + pad + 2,
    size: itemSize,
    font: fonts.regular,
    color: BLACK,
  })
}
