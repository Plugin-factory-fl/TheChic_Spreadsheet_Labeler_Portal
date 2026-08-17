import type { ColumnKey } from './types'

const ALIASES: Record<ColumnKey, string[]> = {
  itemNumber: ['item #', 'item number', 'item no', 'itemnum', 'barcode'],
  vendorCode: ['vendor code', 'vendorcode'],
  deptCode: ['dept code', 'department code'],
  itemName: ['item name'],
  description: ['description'],
  longDescription: ['long description', 'long desc'],
  vendorItemName: ['vendor item name', 'vendor item'],
  color: ['color', 'colour'],
  size: ['size'],
  quantity: ['o/h qty', 'oh qty', 'on hand qty', 'quantity'],
  retailPrice: ['retail price', 'msrp'],
  salePrice: ['sale price'],
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/[_./]+/g, ' ')
    .replace(/[#]/g, '#')
    .replace(/\s+/g, ' ')
    .trim()
}

function scoreHeader(normalized: string, aliases: string[]): number {
  let best = 0
  for (const alias of aliases) {
    let score = 0
    if (normalized === alias) score = 100 + alias.length
    else if (normalized.startsWith(`${alias} `) || alias.startsWith(`${normalized} `)) score = 40 + alias.length
    else if (normalized.includes(alias)) score = 10 + alias.length
    if (score > best) best = score
  }
  return best
}

export function detectHeaderRow(rows: unknown[][]): number {
  let bestIndex = 0
  let bestScore = -1
  const limit = Math.min(rows.length, 25)

  for (let i = 0; i < limit; i++) {
    const cells = rows[i] ?? []
    let score = 0
    for (const cell of cells) {
      const n = normalizeHeader(cell)
      if (!n) continue
      for (const aliases of Object.values(ALIASES)) {
        score += scoreHeader(n, aliases)
      }
    }
    if (score > bestScore) {
      bestScore = score
      bestIndex = i
    }
  }

  return bestIndex
}

export function mapColumns(headerRow: unknown[]): Partial<Record<ColumnKey, number>> {
  const mapped: Partial<Record<ColumnKey, number>> = {}
  const used = new Set<number>()

  for (const [key, aliases] of Object.entries(ALIASES) as Array<[ColumnKey, string[]]>) {
    let bestCol = -1
    let bestScore = 0
    headerRow.forEach((cell, col) => {
      if (used.has(col)) return
      const score = scoreHeader(normalizeHeader(cell), aliases)
      if (score > bestScore) {
        bestScore = score
        bestCol = col
      }
    })
    if (bestCol >= 0 && bestScore > 0) {
      mapped[key] = bestCol
      used.add(bestCol)
    }
  }

  return mapped
}
