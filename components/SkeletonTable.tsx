'use client'

const SKELETON_ROWS = 3
const SKELETON_COLS = 6

function SkeletonCell({ wide = false }: { wide?: boolean }) {
  return (
    <td className="px-4 py-4 align-top">
      <div className={`skeleton h-4 ${wide ? 'w-full' : 'w-16'} rounded mb-2`} />
      {wide && <div className="skeleton h-4 w-3/4 rounded mb-2" />}
      {wide && <div className="skeleton h-4 w-5/6 rounded" />}
    </td>
  )
}

export default function SkeletonTable() {
  return (
    <div className="animate-fade-in space-y-4">
      <div className="space-y-2">
        <div className="skeleton h-6 w-64 rounded" />
        <div className="skeleton h-4 w-48 rounded" />
      </div>

      <div className="rounded-xl border border-brand-border overflow-hidden">
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-brand-border/80">
              {Array.from({ length: SKELETON_COLS }).map((_, i) => (
                <th key={i} className="px-4 py-3.5">
                  <div className="skeleton h-3 w-20 rounded" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SKELETON_ROWS }).map((_, rowIdx) => (
              <tr
                key={rowIdx}
                className={rowIdx % 2 === 0 ? 'bg-brand-surface' : 'bg-brand-dark'}
              >
                <SkeletonCell />
                <SkeletonCell />
                <SkeletonCell />
                <SkeletonCell wide />
                <SkeletonCell wide />
                <SkeletonCell wide />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Loading label */}
      <div className="flex items-center gap-3 text-sm text-brand-textSecondary">
        <svg className="w-4 h-4 animate-spin text-brand-teal flex-shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span>
          Analyse des données en cours avec Gemini AI… cela peut prendre quelques secondes.
        </span>
      </div>
    </div>
  )
}
