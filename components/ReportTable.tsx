'use client'

import { ReportRow } from '@/types'

interface ReportTableProps {
  rows: ReportRow[]
  period?: string
}

function CriticalBadge({ value }: { value: number }) {
  if (value >= 5) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-brand-critical/15 text-brand-critical border border-brand-critical/30">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-critical animate-pulse" />
        {value}
      </span>
    )
  }
  if (value >= 2) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-brand-warning/15 text-brand-warning border border-brand-warning/30">
        {value}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-brand-border text-brand-textSecondary">
      {value}
    </span>
  )
}

const HEADERS = [
  { key: 'poste', label: 'Postes', width: 'w-24' },
  { key: 'nombre_alertes', label: "Nombre d'alertes", width: 'w-28' },
  { key: 'alertes_critiques', label: 'Alertes critiques', width: 'w-28' },
  { key: 'problemes_cles', label: 'Problèmes clés persistants', width: 'min-w-[220px]' },
  { key: 'analyses', label: 'Analyses', width: 'min-w-[220px]' },
  { key: 'actions', label: 'Actions pour SBEE', width: 'min-w-[220px]' },
]

export default function ReportTable({ rows, period }: ReportTableProps) {
  const today = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="animate-slide-up space-y-4" id="report-table-section">
      {/* Section title */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-brand-textPrimary">
            Tableau de synthèse des alertes
          </h2>
          {period && (
            <p className="text-sm text-brand-textSecondary mt-0.5">
              Période : <span className="text-brand-teal font-medium">{period}</span>
              {' · '}
              <span className="font-medium text-brand-textSecondary">{rows.length} poste(s)</span>
            </p>
          )}
        </div>

        {/* Stats badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1 rounded-full border border-brand-border bg-brand-dark text-xs text-brand-textSecondary">
            {rows.reduce((s, r) => s + r.nombre_alertes, 0)} alertes totales
          </div>
          <div className="px-3 py-1 rounded-full border border-brand-critical/30 bg-brand-critical/5 text-xs text-brand-critical font-medium">
            {rows.reduce((s, r) => s + r.alertes_critiques, 0)} critiques
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-scroll-container rounded-xl border border-brand-border shadow-xl shadow-black/30 overflow-hidden" id="report-table-wrapper">
        <table className="w-full border-collapse" id="report-table">
          <thead>
            <tr className="bg-brand-border/80">
              {HEADERS.map((h) => (
                <th
                  key={h.key}
                  className={`${h.width} px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-brand-teal whitespace-nowrap`}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={`${row.poste}-${i}`}
                className={`report-row ${i % 2 === 0 ? 'bg-brand-surface' : 'bg-brand-dark'}`}
              >
                {/* Poste */}
                <td className="px-4 py-4 align-top">
                  <span className="text-brand-teal font-bold font-mono text-sm tracking-wide">
                    {row.poste}
                  </span>
                </td>

                {/* Nombre d'alertes */}
                <td className="px-4 py-4 text-center align-top">
                  <span className="text-brand-textPrimary font-semibold text-sm">
                    {row.nombre_alertes}
                  </span>
                </td>

                {/* Alertes critiques */}
                <td className="px-4 py-4 text-center align-top">
                  <CriticalBadge value={row.alertes_critiques} />
                </td>

                {/* Problèmes clés */}
                <td className="px-4 py-4 align-top">
                  <p className="text-sm text-brand-textPrimary leading-relaxed max-w-xs">
                    {row.problemes_cles}
                  </p>
                </td>

                {/* Analyses */}
                <td className="px-4 py-4 align-top">
                  <p className="text-sm text-brand-textPrimary leading-relaxed max-w-xs">
                    {row.analyses}
                  </p>
                </td>

                {/* Actions */}
                <td className="px-4 py-4 align-top">
                  <p className="text-sm text-brand-textPrimary leading-relaxed max-w-xs">
                    {row.actions}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <p className="text-[11px] text-brand-textSecondary text-right">
        Généré le {today} — Smarterise Internal Tools
      </p>
    </div>
  )
}
