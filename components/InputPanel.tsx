'use client'

const SAMPLE_INPUT_A = `Site C132
Parameter	Max Value	Threshold	First Breach Time	Last Recovery Time	Total Duration (mins)	Breach Occurrences	Status	Action
Voltage Phase C	240.31V	240.0V	2026-04-09 02:12:58 PM	2026-04-09 02:25:58 PM	24	3	Recovered	View Site
Voltage Phase B	240.0V	240.0V	2026-04-09 02:13:28 PM	2026-04-09 02:25:28 PM	20	3	Recovered	View Site
DT Overload	104.18%	100.0%	2026-04-09 09:45:26 AM	2026-04-09 05:36:02 PM	1157	7	Recovered	View Site
Voltage Phase A	241.82V	240.0V	2026-04-09 02:12:53 PM	2026-04-09 02:27:53 PM	15	1	Recovered	View Site
Site C098
Parameter	Max Value	Threshold	First Breach Time	Last Recovery Time	Total Duration (mins)	Breach Occurrences	Status	Action
Current Unbalance Factor	43.14%	40.0%	2026-04-09 08:29:22 PM	2026-04-09 08:40:22 PM	16	3	Recovered	View Site
DT Overload	101.44%	100.0%	2026-04-09 03:52:06 PM	2026-04-09 05:42:06 PM	59	8	Recovered	View Site
Site C056
Parameter	Max Value	Threshold	First Breach Time	Last Recovery Time	Total Duration (mins)	Breach Occurrences	Status	Action
Voltage Unbalance Factor	9.32%	3.0%	2026-04-09 08:42:45 PM	2026-04-10 06:02:45 AM	560	1	Recovered	View Site`

const SAMPLE_INPUT_B = `CRITICAL ALERT: Site C132: Neutral Current
CRITICAL ALERT: Site C132: Current Unbalance
CRITICAL ALERT: Site C132: DT Overload
CRITICAL ALERT: Site C056: Voltage Unbalance
CRITICAL ALERT: Site C056: Neutral Current
CRITICAL ALERT: Site C056: DT Overload
CRITICAL ALERT: Site C056: Current Unbalance
CRITICAL ALERT: Site C132: Neutral Current
CRITICAL ALERT: Site C132: DT Overload
CRITICAL ALERT: Site C056: Neutral Current
CRITICAL ALERT: Site C056: DT Overload
CRITICAL ALERT: Site C056: Current Unbalance`

const SAMPLE_PERIOD = '9 avril 2026'

interface InputPanelProps {
  inputA: string
  inputB: string
  period: string
  onInputAChange: (val: string) => void
  onInputBChange: (val: string) => void
  onPeriodChange: (val: string) => void
  onReset: () => void
  disabled?: boolean
  isCollapsed?: boolean
  onExpandToggle?: () => void
}

export default function InputPanel({
  inputA,
  inputB,
  period,
  onInputAChange,
  onInputBChange,
  onPeriodChange,
  onReset,
  disabled = false,
  isCollapsed = false,
  onExpandToggle,
}: InputPanelProps) {
  const loadSample = () => {
    onInputAChange(SAMPLE_INPUT_A)
    onInputBChange(SAMPLE_INPUT_B)
    onPeriodChange(SAMPLE_PERIOD)
  }

  if (isCollapsed) {
    return (
      <div className="animate-fade-in">
        <button
          onClick={onExpandToggle}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-border bg-brand-surface text-brand-textSecondary hover:text-brand-teal hover:border-brand-teal transition-all text-sm font-medium"
          id="btn-expand-inputs"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Modifier les données
        </button>
      </div>
    )
  }

  return (
    <div className="animate-slide-up space-y-5">
      {/* Panel header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-textPrimary">Données d&apos;entrée</h2>
          <p className="text-xs text-brand-textSecondary mt-0.5">
            Collez vos données d&apos;alertes ci-dessous pour générer le tableau de rapport
          </p>
        </div>
        <button
          onClick={loadSample}
          disabled={disabled}
          id="btn-load-sample"
          className="text-xs px-3 py-1.5 rounded-md border border-brand-teal/40 text-brand-teal hover:bg-brand-teal/10 transition-all font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Charger données de test
        </button>
      </div>

      {/* Reporting period */}
      <div className="space-y-1.5">
        <label htmlFor="input-period" className="text-sm font-medium text-brand-textSecondary flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-brand-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Période du rapport
        </label>
        <input
          id="input-period"
          type="text"
          value={period}
          onChange={(e) => onPeriodChange(e.target.value)}
          disabled={disabled}
          placeholder="ex. : 1–9 avril 2026"
          className="w-full sm:w-72 px-3 py-2.5 rounded-lg bg-brand-dark border border-brand-border text-brand-textPrimary placeholder-brand-textSecondary/50 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      {/* Input A */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-5 h-5 rounded text-xs font-bold bg-brand-teal/10 border border-brand-teal/30 text-brand-teal">A</span>
          <label htmlFor="input-a" className="text-sm font-semibold text-brand-textPrimary">
            Résumé des alertes quotidiennes
          </label>
          <span className="text-xs text-brand-textSecondary">(requis)</span>
        </div>
        <div className="relative">
          <textarea
            id="input-a"
            value={inputA}
            onChange={(e) => onInputAChange(e.target.value)}
            disabled={disabled}
            placeholder="Collez ici les résumés d'alertes quotidiens (format tableau)..."
            rows={10}
            className="w-full px-4 py-3 rounded-xl bg-brand-dark border border-brand-border text-brand-textPrimary placeholder-brand-textSecondary/40 text-sm font-mono leading-relaxed resize-y transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[200px]"
          />
          {inputA && (
            <div className="absolute top-2 right-2">
              <span className="text-[10px] text-brand-textSecondary bg-brand-surface px-2 py-0.5 rounded-full border border-brand-border">
                {inputA.split('\n').length} lignes
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Input B */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-5 h-5 rounded text-xs font-bold bg-brand-blue/10 border border-brand-blue/30 text-brand-blue">B</span>
          <label htmlFor="input-b" className="text-sm font-semibold text-brand-textPrimary">
            Alertes critiques (sujets d&apos;emails)
          </label>
          <span className="text-xs text-brand-textSecondary">(optionnel)</span>
        </div>
        <textarea
          id="input-b"
          value={inputB}
          onChange={(e) => onInputBChange(e.target.value)}
          disabled={disabled}
          placeholder="Collez ici les sujets des emails d'alertes critiques (un par ligne)..."
          rows={5}
          className="w-full px-4 py-3 rounded-xl bg-brand-dark border border-brand-border text-brand-textPrimary placeholder-brand-textSecondary/40 text-sm font-mono leading-relaxed resize-y transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[100px]"
        />
      </div>

      {/* Reset button */}
      <div className="flex justify-end">
        <button
          onClick={onReset}
          disabled={disabled}
          id="btn-reset"
          className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg text-brand-textSecondary hover:text-brand-critical hover:border-brand-critical border border-brand-border transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Réinitialiser
        </button>
      </div>
    </div>
  )
}
