import { expandSelectedRows, rowToPayload } from './labels/expand'
import { clampRange, pageCountForLabels } from './labels/layout'
import { buildLabelPdf, openPdfInNewTab } from './labels/pdf'
import { AVERY_5160 } from './labels/templates'
import { parseSpreadsheet } from './spreadsheet/parse'
import type { InventoryRow, ParseResult } from './spreadsheet/types'
import { escapeHtml, formatMoney } from './ui/html'
import './styles.css'

const sheet = AVERY_5160

const state = {
  parse: null as ParseResult | null,
  startRow: 1,
  startCol: 1,
  endRow: sheet.rows,
  endCol: sheet.columns,
  picking: 'start' as 'start' | 'end',
  copiesFromQty: true,
}

function $(id: string): HTMLElement {
  const el = document.getElementById(id)
  if (!el) throw new Error(`Missing #${id}`)
  return el
}

function setStatus(id: string, text: string, kind: '' | 'success' | 'error' = '') {
  const el = $(id)
  el.textContent = text
  el.className = kind ? `status ${kind}` : 'status'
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
  const range = currentRange()
  state.startRow = range.startRow
  state.startCol = range.startCol
  state.endRow = range.endRow
  state.endCol = range.endCol
  $('start-label').textContent = `${range.startRow},${range.startCol}`
  $('end-label').textContent = `${range.endRow},${range.endCol}`

  $('label-grid')
    .querySelectorAll<HTMLButtonElement>('.label-grid-cell')
    .forEach((cell) => {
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
      cell.dataset.index = String((row - 1) * sheet.columns + (col - 1))
      cell.title = `Row ${row}, column ${col}`
      cell.textContent = `${row},${col}`
      cell.addEventListener('click', () => {
        if (state.picking === 'start') {
          state.startRow = row
          state.startCol = col
          state.picking = 'end'
        } else {
          state.endRow = row
          state.endCol = col
          state.picking = 'start'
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
    preview.replaceChildren()
    return
  }
  const label = rowToPayload(row)
  preview.innerHTML = `
    <div class="preview-copy">
      <div>${escapeHtml(label.vendorItemName)}</div>
      <div>${escapeHtml(label.itemName)}</div>
      <div class="preview-split"><span>${escapeHtml(label.deptCode)}</span><span>${escapeHtml(label.vendorCode)}</span></div>
      <div>${escapeHtml(label.color)}</div>
      <div class="preview-split"><span>${escapeHtml(label.size)}</span><span>${escapeHtml(label.price)}</span></div>
    </div>
    <div class="preview-code">
      <div class="preview-barcode"></div>
      <div class="preview-item">${escapeHtml(label.itemNumber)}</div>
    </div>
  `
}

function paintItemList() {
  const list = $('item-list')
  const rows = state.parse?.rows ?? []
  if (!rows.length) {
    list.innerHTML = '<li class="item-meta">No items found in this file.</li>'
    return
  }

  list.innerHTML = rows
    .map((row) => {
      const detail = [row.size, row.color].filter(Boolean).join(' · ')
      return `
        <li>
          <label>
            <input type="checkbox" data-id="${row.id}" ${row.selected ? 'checked' : ''} />
            <span>
              <span class="item-id">${escapeHtml(row.itemNumber || row.itemName)}</span>
              <span class="item-meta">${escapeHtml(detail || 'No size/color')} · ${formatMoney(row.salePrice ?? row.retailPrice)} · qty ${row.quantity}</span>
            </span>
          </label>
        </li>`
    })
    .join('')

  list.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', () => {
      const row = state.parse?.rows.find((item) => item.id === Number(input.dataset.id))
      if (row) row.selected = input.checked
      paintSelectionSummary()
      paintPreview()
    })
  })
}

function paintSelectionSummary() {
  if (!state.parse) {
    $('selection-summary').textContent = ''
    return
  }
  const count = labelCount()
  const range = currentRange()
  const pages = pageCountForLabels(count, sheet, range.startIndex, range.endIndex)
  $('selection-summary').textContent =
    `${selectedRows().length} selected · ${count} labels · ${pages} sheet${pages === 1 ? '' : 's'}`
}

function showPrint(result: ParseResult) {
  state.parse = result
  $('file-summary').textContent = `${result.fileName} · ${result.rows.length} items`
  $('drop-title').textContent = result.fileName
  paintItemList()
  paintPreview()
  paintSelectionSummary()
  $('print-panel').hidden = false
  $('print-panel').scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function handleFile(file: File) {
  setStatus('upload-status', `Reading ${file.name}…`)
  $('drop-title').textContent = `Opening ${file.name}`
  try {
    const result = await parseSpreadsheet(file)
    setStatus('upload-status', `${result.rows.length} items ready to print.`, 'success')
    showPrint(result)
  } catch (err) {
    console.error(err)
    setStatus(
      'upload-status',
      err instanceof Error ? err.message : 'Could not read that spreadsheet.',
      'error',
    )
    $('drop-title').textContent = 'Drop your spreadsheet here'
  }
}

async function printLabels() {
  const labels = expandSelectedRows(selectedRows(), state.copiesFromQty)
  if (!labels.length) {
    setStatus('print-status', 'Select at least one item first.', 'error')
    return
  }

  const range = currentRange()
  const printBtn = $('btn-print') as HTMLButtonElement
  printBtn.disabled = true
  printBtn.textContent = 'Preparing PDF…'
  setStatus('print-status', '')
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
    const pages = pageCountForLabels(labels.length, sheet, range.startIndex, range.endIndex)
    setStatus(
      'print-status',
      `${labels.length} labels on ${pages} sheet${pages === 1 ? '' : 's'}. Print at 100% scale.`,
      'success',
    )
  } catch (err) {
    console.error(err)
    setStatus('print-status', err instanceof Error ? err.message : 'Print failed.', 'error')
  } finally {
    printBtn.disabled = false
    printBtn.textContent = 'Print labels'
  }
}

export function mountApp() {
  buildGrid()

  const sample = $('sample-link') as HTMLAnchorElement
  sample.href = `${import.meta.env.BASE_URL}sample-inventory.csv`

  const dropzone = $('dropzone')
  const fileInput = $('file-input') as HTMLInputElement
  const form = $('upload-form') as HTMLFormElement

  form.addEventListener('submit', (event) => event.preventDefault())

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
    onFiles((event as DragEvent).dataTransfer?.files ?? null)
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
    $('print-panel').hidden = true
    $('drop-title').textContent = 'Drop your spreadsheet here'
    setStatus('upload-status', '')
    setStatus('print-status', '')
  })

  $('btn-print').addEventListener('click', () => {
    void printLabels()
  })
}
