'use client'

import { useState, useCallback } from 'react'
import Header from '@/components/Header'
import InputPanel from '@/components/InputPanel'
import GenerateButton from '@/components/GenerateButton'
import ReportTable from '@/components/ReportTable'
import CopyExportBar from '@/components/CopyExportBar'
import SkeletonTable from '@/components/SkeletonTable'
import AlertBanner from '@/components/AlertBanner'

import { parseAlerts } from '@/lib/parseAlerts'
import { parseCriticalEmails, buildEmailParamFrequency } from '@/lib/parseCriticalEmails'

import { AppState, GenerateTablePayload, GenerateTableResponse, ReportRow, SiteAlertData } from '@/types'

export default function HomePage() {
  const [inputA, setInputA] = useState('')
  const [inputB, setInputB] = useState('')
  const [period, setPeriod] = useState('')

  const [appState, setAppState] = useState<AppState>('idle')
  const [reportRows, setReportRows] = useState<ReportRow[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [inputsCollapsed, setInputsCollapsed] = useState(false)

  const handleReset = useCallback(() => {
    setInputA('')
    setInputB('')
    setPeriod('')
    setAppState('idle')
    setReportRows([])
    setErrorMessage(null)
    setInputsCollapsed(false)
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!inputA.trim()) return

    setAppState('loading')
    setErrorMessage(null)
    setInputsCollapsed(true)

    try {
      // ── Step 1: Parse Input A ──────────────────────────────────────────────
      const parsedSites = parseAlerts(inputA)

      if (parsedSites.length === 0) {
        setErrorMessage(
          "Aucun site n'a pu être détecté dans vos données. Vérifiez que le format inclut des en-têtes comme « Site C132 »."
        )
        setAppState('error')
        setInputsCollapsed(false)
        return
      }

      // ── Step 2: Parse Input B ──────────────────────────────────────────────
      const criticalEmailSummary = parseCriticalEmails(inputB)

      // ── Step 3: Merge and build SiteAlertData ─────────────────────────────
      const sites: SiteAlertData[] = parsedSites.map((site) => {
        const emailData = criticalEmailSummary[site.siteId]
        const emailCount = emailData?.count ?? 0

        // Use the higher of the two critical counts
        const criticalCount = Math.max(site.criticalCountFromA, emailCount)

        const criticalEmailParameters = emailData
          ? buildEmailParamFrequency(emailData.parameters)
          : []

        return {
          siteId: site.siteId,
          totalOccurrences: site.totalOccurrences,
          criticalCount,
          parameters: site.rows.map((row) => ({
            name: row.parameter,
            maxValue: row.maxValue,
            threshold: row.threshold,
            totalDurationMins: row.totalDurationMins,
            occurrences: row.breachOccurrences,
            status: row.status,
            isCritical: row.isCritical,
          })),
          criticalEmailParameters,
        }
      })

      // ── Step 4: Call /api/generate-table ──────────────────────────────────
      const payload: GenerateTablePayload = {
        reportingPeriod: period || 'période non spécifiée',
        sites,
      }

      const response = await fetch('/api/generate-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data: GenerateTableResponse & { error?: string } = await response.json()

      if (!response.ok || data.error) {
        throw new Error(data.error || `Erreur HTTP ${response.status}`)
      }

      if (!data.sites || data.sites.length === 0) {
        throw new Error("L'IA n'a retourné aucune donnée. Veuillez réessayer.")
      }

      setReportRows(data.sites)
      setAppState('success')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur inconnue.'
      setErrorMessage(message)
      setAppState('error')
      setInputsCollapsed(false)
    }
  }, [inputA, inputB, period])

  const canGenerate = inputA.trim().length > 0

  return (
    <div className="min-h-screen bg-brand-bg">
      <Header />

      {/* Hero gradient bar */}
      <div className="h-1 bg-gradient-to-r from-brand-teal via-brand-blue to-brand-teal bg-[length:200%_100%] animate-pulse" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8" id="main-content">
        {/* Page heading */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-brand-textPrimary leading-tight">
            Génération du{' '}
            <span className="teal-gradient-text">tableau de synthèse</span>
            <br />
            <span className="text-brand-textSecondary font-medium text-xl sm:text-2xl">
              des alertes réseau — SBEE
            </span>
          </h1>
          <p className="text-sm text-brand-textSecondary max-w-2xl leading-relaxed">
            Collez vos données d&apos;alertes quotidiennes et les sujets d&apos;alertes critiques,
            puis laissez l&apos;IA générer automatiquement le tableau de rapport en français.
          </p>
        </div>

        {/* ── Input section ─────────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-7 space-y-6 shadow-xl shadow-black/20">
          <InputPanel
            inputA={inputA}
            inputB={inputB}
            period={period}
            onInputAChange={setInputA}
            onInputBChange={setInputB}
            onPeriodChange={setPeriod}
            onReset={handleReset}
            disabled={appState === 'loading'}
            isCollapsed={inputsCollapsed}
            onExpandToggle={() => setInputsCollapsed(false)}
          />

          {/* Divider shown only when not collapsed */}
          {!inputsCollapsed && (
            <div className="border-t border-brand-border" />
          )}

          <div className="flex items-start gap-4 flex-wrap">
            <GenerateButton
              onClick={handleGenerate}
              disabled={!canGenerate}
              loading={appState === 'loading'}
            />
          </div>
        </div>

        {/* ── Error state ───────────────────────────────────────────────────── */}
        {appState === 'error' && errorMessage && (
          <AlertBanner
            type="error"
            title="Erreur lors de la génération"
            message={errorMessage}
            onRetry={handleGenerate}
            onDismiss={() => {
              setAppState('idle')
              setErrorMessage(null)
            }}
          />
        )}

        {/* ── Loading skeleton ──────────────────────────────────────────────── */}
        {appState === 'loading' && (
          <div className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-7 shadow-xl shadow-black/20">
            <SkeletonTable />
          </div>
        )}

        {/* ── Success: report table + export ───────────────────────────────── */}
        {appState === 'success' && reportRows.length > 0 && (
          <div className="rounded-2xl border border-brand-teal/20 bg-brand-surface p-5 sm:p-7 space-y-6 shadow-xl shadow-brand-teal/5">
            {/* Success banner */}
            <AlertBanner
              type="info"
              title={`Tableau généré avec succès — ${reportRows.length} poste(s) analysé(s)`}
              onDismiss={() => {}}
            />

            <ReportTable rows={reportRows} period={period} />

            <div className="border-t border-brand-border" />

            <CopyExportBar rows={reportRows} period={period} />
          </div>
        )}

        {/* ── How it works — shown only in idle state ───────────────────────── */}
        {appState === 'idle' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
            {[
              {
                step: '01',
                title: 'Collez vos données',
                desc: "Copiez les données d'alertes depuis votre plateforme de monitoring et collez-les dans les champs ci-dessus.",
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                ),
              },
              {
                step: '02',
                title: "Analyse par l'IA",
                desc: "Gemini analyse les anomalies, identifie les causes et génère des recommandations techniques en français.",
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                ),
              },
              {
                step: '03',
                title: 'Exportez le rapport',
                desc: "Copiez le tableau en texte brut, HTML ou téléchargez le CSV pour l'intégrer directement dans vos rapports SBEE.",
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                ),
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-brand-border bg-brand-surface/60 p-5 space-y-3 hover:border-brand-teal/30 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-brand-teal bg-brand-teal/10 border border-brand-teal/20 px-2 py-0.5 rounded">
                    {item.step}
                  </span>
                  <svg
                    className="w-5 h-5 text-brand-textSecondary group-hover:text-brand-teal transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {item.icon}
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-brand-textPrimary">{item.title}</h3>
                <p className="text-xs text-brand-textSecondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border mt-16 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-textSecondary">
          <span>
            © {new Date().getFullYear()}{' '}
            <span className="text-brand-teal font-semibold">Smarterise Integrated Solutions</span>
            {' '}— Outil interne, usage confidentiel
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Powered by Google Gemini 1.5 Flash
          </span>
        </div>
      </footer>
    </div>
  )
}
