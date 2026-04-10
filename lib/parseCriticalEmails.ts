import { CriticalEmail, CriticalEmailSummary } from '@/types'

/**
 * Parses Input B: a list of critical alert email subjects.
 * Expected format (one per line):
 * "CRITICAL ALERT: Site C132: Neutral Current"
 * "CRITICAL ALERT: Site C056: DT Overload"
 */
export function parseCriticalEmails(raw: string): CriticalEmailSummary {
  if (!raw?.trim()) return {}

  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean)
  const emails: CriticalEmail[] = []

  for (const line of lines) {
    // Match patterns like: "CRITICAL ALERT: Site C132: Neutral Current"
    // or "CRITICAL: Site C132: Some Parameter"
    const match = line.match(/(?:critical\s+alert|critical)\s*:\s*Site\s+([A-Z0-9]+)\s*:\s*(.+)/i)
    if (match) {
      emails.push({
        siteId: match[1].toUpperCase(),
        parameter: match[2].trim(),
        rawLine: line,
      })
    }
  }

  // Aggregate by site
  const summary: CriticalEmailSummary = {}

  for (const email of emails) {
    if (!summary[email.siteId]) {
      summary[email.siteId] = { count: 0, parameters: [] }
    }
    summary[email.siteId].count++
    summary[email.siteId].parameters.push(email.parameter)
  }

  return summary
}

/**
 * Returns a deduplicated count of unique parameter+site combinations
 * and a frequency map per parameter for a given site.
 */
export function buildEmailParamFrequency(
  parameters: string[]
): { parameter: string; count: number }[] {
  const freq: Record<string, number> = {}
  for (const p of parameters) {
    freq[p] = (freq[p] || 0) + 1
  }
  return Object.entries(freq)
    .map(([parameter, count]) => ({ parameter, count }))
    .sort((a, b) => b.count - a.count)
}
