import type { CsvColumn } from '../types/common'

/** Cells starting with these characters can be executed as formulas by spreadsheet apps. */
const FORMULA_TRIGGER = /^[=+\-@\t\r]/

function escapeCell(raw: string | number | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return ''
  let value = String(raw)
  if (typeof raw === 'string' && FORMULA_TRIGGER.test(value)) {
    value = `'${value}`
  }
  if (/[",\n\r]/.test(value)) {
    value = `"${value.replace(/"/g, '""')}"`
  }
  return value
}

/** Serialises rows into RFC 4180 CSV text. */
export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  const header = columns.map((column) => escapeCell(column.header)).join(',')
  const body = rows.map((row) => columns.map((column) => escapeCell(column.value(row))).join(','))
  return [header, ...body].join('\r\n')
}

/** "User Directory" → "datapulse-user-directory-2026-11-24.csv" */
export function buildCsvFileName(name: string, date: Date = new Date()): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return `datapulse-${slug}-${stamp}.csv`
}

/**
 * Builds the CSV and triggers a browser download.
 * A UTF-8 BOM is prepended so Excel renders "₹" and accented names correctly.
 * Returns the byte size of the generated file.
 */
export function downloadCsv<T>(fileName: string, rows: readonly T[], columns: readonly CsvColumn<T>[]): number {
  const csv = `﻿${toCsv(rows, columns)}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Give the browser a tick to start the download before releasing the blob.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  return blob.size
}
