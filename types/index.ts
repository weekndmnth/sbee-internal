// ─── Raw parsed parameter row from Input A ───────────────────────────────────

export interface AlertRow {
  parameter: string
  maxValue: string
  maxValueNumeric: number
  unit: string
  threshold: string
  thresholdNumeric: number
  firstBreachTime: string
  lastRecoveryTime: string
  totalDurationMins: number
  breachOccurrences: number
  status: 'Active' | 'Recovered' | string
  isCritical: boolean
}

// ─── A fully parsed site block from Input A ──────────────────────────────────

export interface ParsedSite {
  siteId: string
  rows: AlertRow[]
  totalOccurrences: number
  criticalCountFromA: number
}

// ─── A critical email entry parsed from Input B ───────────────────────────────

export interface CriticalEmail {
  siteId: string
  parameter: string
  rawLine: string
}

// ─── Critical email count per site (from Input B) ────────────────────────────

export interface CriticalEmailSummary {
  [siteId: string]: {
    count: number
    parameters: string[]
  }
}

// ─── Final aggregated data per site sent to the API ──────────────────────────

export interface SiteAlertData {
  siteId: string
  totalOccurrences: number
  criticalCount: number
  parameters: {
    name: string
    maxValue: string
    threshold: string
    totalDurationMins: number
    occurrences: number
    status: string
    isCritical: boolean
  }[]
  criticalEmailParameters: {
    parameter: string
    count: number
  }[]
}

// ─── Payload sent to /api/generate-table ─────────────────────────────────────

export interface GenerateTablePayload {
  reportingPeriod: string
  sites: SiteAlertData[]
}

// ─── A single row in the final report ────────────────────────────────────────

export interface ReportRow {
  poste: string
  nombre_alertes: number
  alertes_critiques: number
  problemes_cles: string
  analyses: string
  actions: string
}

// ─── API response from /api/generate-table ───────────────────────────────────

export interface GenerateTableResponse {
  sites: ReportRow[]
}

// ─── App-level UI state ───────────────────────────────────────────────────────

export type AppState = 'idle' | 'loading' | 'success' | 'error'
