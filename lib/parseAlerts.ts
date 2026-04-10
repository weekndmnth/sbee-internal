import { AlertRow, ParsedSite } from '@/types'

/**
 * Extracts a numeric value and unit from strings like "240.31V", "104.18%", "301A"
 */
function parseValueAndUnit(raw: string): { numeric: number; unit: string } {
  const match = raw.trim().match(/^([\d.]+)\s*([A-Za-z%]*)$/)
  if (!match) return { numeric: parseFloat(raw) || 0, unit: '' }
  return { numeric: parseFloat(match[1]) || 0, unit: match[2] || '' }
}

/**
 * Determines if an alert row is critical based on:
 * - Status is "Active" (not recovered), OR
 * - For percentage values: max/threshold >= 1.5
 * - For voltage/other values: max/threshold > 1.02
 */
function isCriticalRow(row: Omit<AlertRow, 'isCritical'>): boolean {
  if (row.status === 'Active') return true
  if (row.thresholdNumeric === 0) return false

  const ratio = row.maxValueNumeric / row.thresholdNumeric
  const isPercentage = row.unit === '%'

  if (isPercentage) {
    return ratio >= 1.5
  }
  return ratio > 1.02
}

/**
 * Parses a single tab-separated row of alert data into an AlertRow object.
 * Returns null if the row cannot be parsed (e.g., header row, empty row).
 */
function parseAlertRow(line: string): AlertRow | null {
  // Split by tab first, then by multiple spaces as fallback
  let parts = line.split('\t').map((p) => p.trim())

  // If tab splitting gave only 1 part, try splitting by 2+ spaces
  if (parts.length < 5) {
    parts = line.split(/\s{2,}/).map((p) => p.trim())
  }

  // We need at least 8 columns
  if (parts.length < 8) return null

  // Skip header rows
  const firstCell = parts[0].toLowerCase()
  if (
    firstCell === 'parameter' ||
    firstCell === 'paramètre' ||
    firstCell === 'parametres' ||
    firstCell === ''
  )
    return null

  // Skip "View Site" or "Action" only rows
  if (parts[0] === 'View Site' || parts[0] === 'Action') return null

  const maxRaw = parts[1] || ''
  const thresholdRaw = parts[2] || ''
  const firstBreachTime = parts[3] || ''
  const lastRecoveryTime = parts[4] || ''
  const totalDurationMins = parseInt(parts[5] || '0', 10) || 0
  const breachOccurrences = parseInt(parts[6] || '0', 10) || 0
  const status = parts[7] || 'Unknown'

  const { numeric: maxValueNumeric, unit } = parseValueAndUnit(maxRaw)
  const { numeric: thresholdNumeric } = parseValueAndUnit(thresholdRaw)

  const rowWithoutCritical = {
    parameter: parts[0],
    maxValue: maxRaw,
    maxValueNumeric,
    unit,
    threshold: thresholdRaw,
    thresholdNumeric,
    firstBreachTime,
    lastRecoveryTime,
    totalDurationMins,
    breachOccurrences,
    status,
  }

  return {
    ...rowWithoutCritical,
    isCritical: isCriticalRow(rowWithoutCritical),
  }
}

/**
 * Parses the full Input A text (daily alert summary) into an array of ParsedSite objects.
 * Splits by "Site XXXX" headers and parses each block independently.
 */
export function parseAlerts(raw: string): ParsedSite[] {
  if (!raw?.trim()) return []

  const lines = raw.split('\n').map((l) => l.replace(/\r$/, ''))
  const sites: ParsedSite[] = []

  let currentSiteId: string | null = null
  let currentRows: AlertRow[] = []

  const siteHeaderPattern = /^Site\s+([A-Z0-9]+)\s*$/i

  const pushCurrentSite = () => {
    if (currentSiteId && currentRows.length > 0) {
      const totalOccurrences = currentRows.reduce(
        (sum, r) => sum + r.breachOccurrences,
        0
      )
      const criticalCountFromA = currentRows.filter((r) => r.isCritical).length

      sites.push({
        siteId: currentSiteId,
        rows: currentRows,
        totalOccurrences,
        criticalCountFromA,
      })
    } else if (currentSiteId) {
      // Site with no parseable rows still gets added
      sites.push({
        siteId: currentSiteId,
        rows: [],
        totalOccurrences: 0,
        criticalCountFromA: 0,
      })
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const siteMatch = trimmed.match(siteHeaderPattern)
    if (siteMatch) {
      // Save previous site before starting new one
      pushCurrentSite()
      currentSiteId = siteMatch[1].toUpperCase()
      currentRows = []
      continue
    }

    if (currentSiteId) {
      const row = parseAlertRow(trimmed)
      if (row) {
        currentRows.push(row)
      }
    }
  }

  // Push the last site
  pushCurrentSite()

  return sites
}
