import { ReportRow } from '@/types'

const COLUMNS = [
  'Postes',
  "Nombre d'alertes",
  'Alertes critiques',
  'Problèmes clés persistants',
  'Analyses',
  'Actions pour SBEE',
]

function rowToValues(row: ReportRow): string[] {
  return [
    row.poste,
    String(row.nombre_alertes),
    String(row.alertes_critiques),
    row.problemes_cles,
    row.analyses,
    row.actions,
  ]
}

/**
 * Escapes a cell value for CSV (wraps in quotes, escapes internal quotes)
 */
function csvEscape(val: string): string {
  const escaped = val.replace(/"/g, '""')
  return `"${escaped}"`
}

/**
 * Downloads the report as a UTF-8 CSV file.
 * Uses a BOM prefix so Excel opens it with correct French characters.
 */
export function downloadCSV(rows: ReportRow[], period: string): void {
  const header = COLUMNS.map(csvEscape).join(',')
  const dataRows = rows.map((row) => rowToValues(row).map(csvEscape).join(','))
  const csvContent = [header, ...dataRows].join('\n')

  // BOM for UTF-8 so Excel recognizes encoding
  const bom = '\uFEFF'
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const safePeriod = period.replace(/[^a-z0-9À-ÿ\s-]/gi, '').replace(/\s+/g, '_').toLowerCase()
  const filename = `rapport_alertes_${safePeriod || 'export'}.csv`

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Returns a plain-text tab-separated version of the table (for Google Docs / Word).
 */
export function buildPlainTextTable(rows: ReportRow[]): string {
  const header = COLUMNS.join('\t')
  const dataRows = rows.map((row) => rowToValues(row).join('\t'))
  return [header, ...dataRows].join('\n')
}

/**
 * Returns the HTML markup of the report table.
 * This is the same structure rendered in the UI but as a plain HTML string.
 */
export function buildHTMLTable(rows: ReportRow[]): string {
  const headerCells = COLUMNS.map(
    (col) => `<th style="padding:8px 12px;text-align:left;background:#1f2937;color:#00c896;font-weight:700;font-size:11px;text-transform:uppercase;">${col}</th>`
  ).join('')

  const dataRows = rows
    .map((row, i) => {
      const bg = i % 2 === 0 ? '#111827' : '#0d1117'
      const critColor =
        row.alertes_critiques >= 5
          ? '#ef4444'
          : row.alertes_critiques >= 2
          ? '#f59e0b'
          : '#f9fafb'

      const cells = [
        `<td style="padding:10px 12px;color:#00c896;font-family:monospace;font-weight:700;">${row.poste}</td>`,
        `<td style="padding:10px 12px;color:#f9fafb;text-align:center;">${row.nombre_alertes}</td>`,
        `<td style="padding:10px 12px;color:${critColor};font-weight:700;text-align:center;">${row.alertes_critiques}</td>`,
        `<td style="padding:10px 12px;color:#f9fafb;font-size:13px;line-height:1.6;">${row.problemes_cles}</td>`,
        `<td style="padding:10px 12px;color:#f9fafb;font-size:13px;line-height:1.6;">${row.analyses}</td>`,
        `<td style="padding:10px 12px;color:#f9fafb;font-size:13px;line-height:1.6;">${row.actions}</td>`,
      ].join('')

      return `<tr style="background:${bg};">${cells}</tr>`
    })
    .join('')

  return `<table style="width:100%;border-collapse:collapse;font-family:Inter,sans-serif;">
  <thead><tr>${headerCells}</tr></thead>
  <tbody>${dataRows}</tbody>
</table>`
}

/**
 * Copies text to the clipboard. Returns true on success.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      return true
    } catch {
      return false
    }
  }
}
