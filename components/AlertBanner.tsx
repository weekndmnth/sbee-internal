'use client'

interface AlertBannerProps {
  type: 'error' | 'warning' | 'info'
  title: string
  message?: string
  onRetry?: () => void
  onDismiss?: () => void
}

const CONFIG = {
  error: {
    borderColor: 'border-brand-critical/40',
    bgColor: 'bg-brand-critical/8',
    titleColor: 'text-brand-critical',
    iconColor: 'text-brand-critical',
    icon: (
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
        clipRule="evenodd"
      />
    ),
  },
  warning: {
    borderColor: 'border-brand-warning/40',
    bgColor: 'bg-brand-warning/8',
    titleColor: 'text-brand-warning',
    iconColor: 'text-brand-warning',
    icon: (
      <path
        fillRule="evenodd"
        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    ),
  },
  info: {
    borderColor: 'border-brand-blue/40',
    bgColor: 'bg-brand-blue/8',
    titleColor: 'text-brand-blue',
    iconColor: 'text-brand-blue',
    icon: (
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
        clipRule="evenodd"
      />
    ),
  },
} as const

export default function AlertBanner({
  type,
  title,
  message,
  onRetry,
  onDismiss,
}: AlertBannerProps) {
  const cfg = CONFIG[type]

  return (
    <div
      role="alert"
      className={`animate-slide-up rounded-xl border ${cfg.borderColor} ${cfg.bgColor} p-4 space-y-3`}
    >
      <div className="flex items-start gap-3">
        <svg
          className={`w-5 h-5 flex-shrink-0 mt-0.5 ${cfg.iconColor}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          {cfg.icon}
        </svg>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${cfg.titleColor}`}>{title}</p>
          {message && (
            <p className="text-sm text-brand-textSecondary mt-1 break-words leading-relaxed">
              {message}
            </p>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 text-brand-textSecondary hover:text-brand-textPrimary transition-colors"
            aria-label="Fermer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {onRetry && (
        <div className="flex justify-end">
          <button
            id="btn-retry"
            onClick={onRetry}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-brand-critical/40 text-brand-critical hover:bg-brand-critical/10 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Réessayer
          </button>
        </div>
      )}
    </div>
  )
}
