'use client'

import { useState } from 'react'
import { ReportRow } from '@/types'
import { copyToClipboard, buildPlainTextTable, buildHTMLTable, downloadCSV } from '@/lib/exportUtils'

interface CopyExportBarProps {
  rows: ReportRow[]
  period: string
}

type CopiedState = 'text' | 'html' | null

export default function CopyExportBar({ rows, period }: CopyExportBarProps) {
  const [copied, setCopied] = useState<CopiedState>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCopyText = async () => {
    const text = buildPlainTextTable(rows)
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopied('text')
      setTimeout(() => setCopied(null), 2500)
    } else {
      setError('Impossible de copier. Vérifiez les permissions du navigateur.')
    }
  }

  const handleCopyHTML = async () => {
    const html = buildHTMLTable(rows)
    const ok = await copyToClipboard(html)
    if (ok) {
      setCopied('html')
      setTimeout(() => setCopied(null), 2500)
    } else {
      setError('Impossible de copier. Vérifiez les permissions du navigateur.')
    }
  }

  const handleDownloadCSV = () => {
    try {
      downloadCSV(rows, period)
    } catch {
      setError('Erreur lors du téléchargement du CSV.')
    }
  }

  return (
    <div className="animate-fade-in rounded-xl border border-brand-border bg-brand-surface p-4 space-y-4">
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        <h3 className="text-sm font-semibold text-brand-textPrimary">Exporter le tableau</h3>
      </div>

      <div className="flex flex-wrap gap-3">
        {/* Copy plain text */}
        <button
          id="btn-copy-text"
          onClick={handleCopyText}
          className="btn-teal flex items-center gap-2 px-4 py-2.5 rounded-lg border border-brand-teal/30 bg-brand-teal/10 text-brand-teal text-sm font-medium transition-all hover:bg-brand-teal/20"
        >
          {copied === 'text' ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copié !
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
              Copier le tableau (texte)
            </>
          )}
        </button>

        {/* Copy HTML */}
        <button
          id="btn-copy-html"
          onClick={handleCopyHTML}
          className="btn-teal flex items-center gap-2 px-4 py-2.5 rounded-lg border border-brand-blue/30 bg-brand-blue/10 text-brand-blue text-sm font-medium transition-all hover:bg-brand-blue/20"
        >
          {copied === 'html' ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copié !
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Copier le HTML
            </>
          )}
        </button>

        {/* Download CSV */}
        <button
          id="btn-download-csv"
          onClick={handleDownloadCSV}
          className="btn-teal flex items-center gap-2 px-4 py-2.5 rounded-lg border border-brand-border bg-brand-dark text-brand-textSecondary text-sm font-medium transition-all hover:text-brand-textPrimary hover:border-brand-textSecondary/40"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Télécharger CSV
        </button>
      </div>

      {/* Clipboard error */}
      {error && (
        <p className="text-xs text-brand-critical flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}

      <p className="text-[11px] text-brand-textSecondary/60 leading-relaxed">
        Le texte tabulé est compatible Google Docs et Microsoft Word. Le CSV est encodé en UTF-8 avec BOM pour une compatibilité Excel optimale.
      </p>
    </div>
  )
}
