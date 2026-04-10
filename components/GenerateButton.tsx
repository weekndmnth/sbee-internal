'use client'

interface GenerateButtonProps {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
}

export default function GenerateButton({
  onClick,
  disabled = false,
  loading = false,
}: GenerateButtonProps) {
  return (
    <div className="space-y-2">
      <button
        id="btn-generate"
        onClick={onClick}
        disabled={disabled || loading}
        className="btn-teal relative w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base text-brand-bg bg-gradient-to-r from-brand-teal to-brand-blue shadow-lg shadow-brand-teal/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none transition-all"
        aria-busy={loading}
        aria-label={loading ? "Génération en cours..." : "Générer le tableau de rapport"}
      >
        <span className={`flex items-center justify-center gap-3 ${loading ? 'opacity-0' : 'opacity-100'}`}>
          {/* Spark / AI icon */}
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.2L12 16.4l-6.2 4.5 2.4-7.2L2 9.2h7.6z" />
          </svg>
          Générer le tableau de rapport
        </span>

        {/* Loading spinner overlay */}
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center gap-3">
            <svg
              className="w-5 h-5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span className="font-semibold text-brand-bg">Analyse en cours avec l&apos;IA...</span>
          </span>
        )}
      </button>

      {/* Progress bar shown during loading */}
      {loading && (
        <div className="progress-bar mt-3 rounded-full opacity-90" role="progressbar" aria-label="Chargement en cours" />
      )}

      {disabled && !loading && (
        <p className="text-xs text-brand-textSecondary text-center sm:text-left">
          Veuillez coller des données dans le champ A pour continuer.
        </p>
      )}
    </div>
  )
}
