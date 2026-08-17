import { expandSelectedRows, rowToPayload } from './labels/expand'
import { clampRange, pageCountForLabels } from './labels/layout'
import { buildLabelPdf, openPdfInNewTab } from './labels/pdf'
import { AVERY_5160 } from './labels/templates'
import { mappedFieldLabels, parseSpreadsheet } from './spreadsheet/parse'
import type { InventoryRow, ParseResult } from './spreadsheet/types'
import { escapeHtml, formatMoney } from './ui/html'
import './styles.css'

type GridMode = 'start' | 'end'

const sheet = AVERY_5160

const state = {
  parse: null as ParseResult | null,
  startRow: 1,
  startCol: 1,
  endRow: sheet.rows,
  endCol: sheet.columns,
  gridMode: 'start' as GridMode,
  copiesFromQty: true,
}

function $(id: string): HTMLElement {
  const el = document.getElementById(id)
  if (!el) throw new Error(`Missing #${id}`)
  return el
}

function show(id: string, visible: boolean) {
  $(id).hidden = !visible
}

function setStatus(id: string, text: string, kind: '' | 'success' | 'error' = '') {
  const el = $(id)
  el.textContent = text
  el.className = kind ? `status ${kind}` : id === 'print-status' ? 'status' : 'muted'
}

function selectedRows(): InventoryRow[] {
  return state.parse?.rows.filter((row) => row.selected) ?? []
}

function labelCount(): number {
  return expandSelectedRows(selectedRows(), state.copiesFromQty).length
}

function currentRange() {
  return clampRange(sheet, state.startRow, state.startCol, state.endRow, state.endCol)
}

function paintGrid() {
  const grid = $('label-grid')
  const range = currentRange()
  state.startRow = range.startRow
  state.startCol = range.startCol
  state.endRow = range.endRow
  state.endCol = range.endCol

  $('start-row').textContent = String(range.startRow)
  $('start-col').textContent = String(range.startCol)
  $('end-row').textContent = String(range.endRow)
  $('end-col').textContent = String(range.endCol)
  $('slot-count').textContent = String(range.endIndex - range.startIndex + 1)

  grid.querySelectorAll<HTMLButtonElement>('.label-grid-cell').forEach((cell) => {
    const index = Number(cell.dataset.index)
    cell.classList.toggle('is-range', index >= range.startIndex && index <= range.endIndex)
    cell.classList.toggle('is-start', index === range.startIndex)
    cell.classList.toggle('is-end', index === range.endIndex)
  })
}

function buildGrid() {
  const grid = $('label-grid')
  grid.replaceChildren()
  for (let row = 1; row <= sheet.rows; row++) {
    for (let col = 1; col <= sheet.columns; col++) {
      const cell = document.createElement('button')
      cell.type = 'button'
      cell.className = 'label-grid-cell'
      cell.dataset.row = String(row)
      cell.dataset.col = String(col)
      cell.dataset.index = String((row - 1) * sheet.columns + (col - 1))
      cell.title = `Row ${row}, column ${col}`
      cell.textContent = `${row},${col}`
      cell.addEventListener('click', () => {
        if (state.gridMode === 'start') {
          state.startRow = row
          state.startCol = col
        } else {
          state.endRow = row
          state.endCol = col
        }
        paintGrid()
        paintSelectionSummary()
      })
      grid.appendChild(cell)
    }
  }
  paintGrid()
}

function paintPreview() {
  const preview = $('label-preview')
  const row = selectedRows()[0] ?? state.parse?.rows[0]
  if (!row) {
    preview.innerHTML = '<p class="muted small">Select an item to preview.</p>'
    return
  }
  const label = rowToPayload(row)
  preview.innerHTML = `
    <div class="preview-variants">
      ${escapeHtml(label.variantColors.join(' ') || label.color)}
      <div class="preview-meta">${escapeHtml([label.vendorCode, label.deptCode].filter(Boolean).join(' · '))}</div>
    </div>
    <div class="preview-box">${escapeHtml(label.size)}<br />${escapeHtml(label.color)}</div>
    <div class="preview-msrp">${escapeHtml(label.msrp)}</div>
    <div class="preview-barcode" aria-hidden="true"></div>
    <div class="preview-sale">${escapeHtml(label.salePrice)}</div>
    <div class="preview-item">Item # ${escapeHtml(label.itemNumber)}</div>
  `
}

function paintItemList() {
  const list = $('item-list')
  const rows = state.parse?.rows ?? []
  if (!rows.length) {
    list.innerHTML = '<li class="muted">No items loaded.</li>'
    return
  }

  list.innerHTML = rows
    .map((row) => {
      const detail = [row.size, row.color].filter(Boolean).join(' / ')
      const name = row.itemName && row.itemName !== row.itemNumber ? ` — ${escapeHtml(row.itemName)}` : ''
      return `
        <li>
          <label>
            <input type="checkbox" data-id="${row.id}" ${row.selected ? 'checked' : ''} />
            <span>
              <code>${escapeHtml(row.itemNumber || row.itemName)}</code>
              × ${row.quantity}${name}
              ${detail ? ` · ${escapeHtml(detail)}` : ''}
              ${row.deptCode ? `<span class="tag">${escapeHtml(row.deptCode)}</span>` : ''}
              <span class="muted small"> · ${formatMoney(row.salePrice ?? row.retailPrice)}</span>
            </span>
          </label>
        </li>`
    })
    .join('')

  list.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = Number(input.dataset.id)
      const row = state.parse?.rows.find((item) => item.id === id)
      if (row) row.selected = input.checked
      paintSelectionSummary()
      paintPreview()
    })
  })
}

function paintSelectionSummary() {
  const count = labelCount()
  const range = currentRange()
  const pages = pageCountForLabels(count, sheet, range.startIndex, range.endIndex)
  const firstPageSlots = range.endIndex - range.startIndex + 1
  const overflow =
    count > firstPageSlots
      ? ` First sheet uses ${firstPageSlots} slot(s); remaining labels start at 1,1 on the next sheet.`
      : ''
  $('selection-summary').textContent = state.parse
    ? `${selectedRows().length} row(s) selected · ${count} label(s) · ${pages || 0} page(s).${overflow}`
    : ''
}

function showPrintScreen(result: ParseResult) {
  state.parse = result
  const fields = mappedFieldLabels(result.mapped).join(', ')
  $('file-summary').textContent =
    `${result.fileName} · ${result.rows.length} item(s) from “${result.sheetName}” (header row ${result.headerRow}). Mapped: ${fields}.`
  paintItemList()
  paintPreview()
  paintSelectionSummary()
  show('screen-upload', false)
  show('screen-print', true)
}

async function handleFile(file: File) {
  setStatus('upload-status', `Reading ${file.name}…`)
  try {
    const result = await parseSpreadsheet(file)
    setStatus('upload-status', '')
    showPrintScreen(result)
  } catch (err) {
    setStatus(
      'upload-status',
      err instanceof Error ? err.message : 'Could not read that spreadsheet.',
      'error',
    )
  }
}

async function printLabels() {
  const labels = expandSelectedRows(selectedRows(), state.copiesFromQty)
  if (!labels.length) {
    setStatus('print-status', 'Select at least one item to print.', 'error')
    return
  }

  const range = currentRange()
  const printBtn = $('btn-print') as HTMLButtonElement
  printBtn.disabled = true
  setStatus('print-status', 'Generating PDF…')
  try {
    const pdfBytes = await buildLabelPdf(
      labels,
      sheet,
      range.startRow,
      range.startCol,
      range.endRow,
      range.endCol,
    )
    openPdfInNewTab(pdfBytes)
    const pages = pageCountForLabels(
      labels.length,
      sheet,
      range.startIndex,
      range.endIndex,
    )
    setStatus(
      'print-status',
      `Generated ${labels.length} label(s) on ${pages} page(s). Print at 100% scale — do not use Fit to page.`,
      'success',
    )
  } catch (err) {
    setStatus('print-status', err instanceof Error ? err.message : 'Print failed.', 'error')
  } finally {
    printBtn.disabled = false
  }
}

export function mountApp() {
  buildGrid()

  const sample = $('sample-link') as HTMLAnchorElement
  sample.href = `${import.meta.env.BASE_URL}sample-inventory.csv`

  const dropzone = $('dropzone')
  const fileInput = $('file-input') as HTMLInputElement

  const onFiles = (files: FileList | null) => {
    const file = files?.[0]
    if (file) void handleFile(file)
  }

  fileInput.addEventListener('change', () => onFiles(fileInput.files))

  ;['dragenter', 'dragover'].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      dropzone.classList.add('is-dragging')
    })
  })
  ;['dragleave', 'drop'].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      dropzone.classList.remove('is-dragging')
    })
  })
  dropzone.addEventListener('drop', (event) => {
    const drag = event as DragEvent
    onFiles(drag.dataTransfer?.files ?? null)
  })

  document.querySelectorAll<HTMLInputElement>('input[name="grid-mode"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) state.gridMode = input.value as GridMode
    })
  })

  $('copies-from-qty').addEventListener('change', (event) => {
    state.copiesFromQty = (event.target as HTMLInputElement).checked
    paintSelectionSummary()
  })

  $('btn-select-all').addEventListener('click', () => {
    state.parse?.rows.forEach((row) => {
      row.selected = true
    })
    paintItemList()
    paintPreview()
    paintSelectionSummary()
  })

  $('btn-select-none').addEventListener('click', () => {
    state.parse?.rows.forEach((row) => {
      row.selected = false
    })
    paintItemList()
    paintPreview()
    paintSelectionSummary()
  })

  $('btn-new-file').addEventListener('click', () => {
    state.parse = null
    fileInput.value = ''
    setStatus('upload-status', '')
    setStatus('print-status', '')
    show('screen-print', false)
    show('screen-upload', true)
  })

  $('btn-print').addEventListener('click', () => {
    void printLabels()
  })
}
