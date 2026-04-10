'use client'

export default function Header() {
  return (
    <header className="w-full border-b border-brand-border bg-brand-surface/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Logo + brand wordmark */}
        <div className="flex items-center gap-3">
          {/* Lightning bolt icon */}
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-brand-teal to-brand-blue shadow-lg shadow-brand-teal/20">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5 text-brand-bg"
              aria-hidden="true"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>

          <div>
            <div
              className="text-xl font-black tracking-widest teal-gradient-text"
              aria-label="Smarterise"
            >
              SMARTERISE
            </div>
            <div className="text-[11px] text-brand-textSecondary font-medium tracking-wide leading-none mt-0.5">
              Outil de Rapport d&apos;Alertes — SBEE
            </div>
          </div>
        </div>

        {/* Right badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-border bg-brand-dark/60">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse" />
          <span className="text-xs text-brand-textSecondary font-medium">
            Propulsé par Gemini AI
          </span>
        </div>
      </div>

      {/* Teal bottom glow line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-teal/40 to-transparent" />
    </header>
  )
}
