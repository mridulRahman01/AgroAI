'use client';

// ── Shimmer base ──────────────────────────────────────────────────────────────
export function SkeletonBox({ className = '' }: { className?: string }) {
  return <div className={`skeleton-shimmer ${className}`} />;
}

// ── KPI Card skeleton ─────────────────────────────────────────────────────────
export function KPICardSkeleton() {
  return (
    <div className="card border border-green-100 p-5">
      <div className="flex items-start justify-between mb-4">
        <SkeletonBox className="w-11 h-11 rounded-xl" />
        <SkeletonBox className="w-14 h-4 rounded-full" />
      </div>
      <SkeletonBox className="h-8 w-16 mb-2" />
      <SkeletonBox className="h-4 w-28 mb-2" />
      <SkeletonBox className="h-3 w-20" />
    </div>
  );
}

export function KPICardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <KPICardSkeleton key={i} />
      ))}
    </div>
  );
}

// ── Area/Line chart skeleton ──────────────────────────────────────────────────
export function ChartSkeleton({ height = 280 }: { height?: number }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-2">
          <SkeletonBox className="h-5 w-36" />
          <SkeletonBox className="h-3 w-52" />
        </div>
        <SkeletonBox className="h-8 w-28 rounded-xl" />
      </div>
      <div
        className="relative bg-gray-50 rounded-xl overflow-hidden flex items-end gap-1.5 px-4 pb-4"
        style={{ height }}
      >
        {/* Shimmer overlay */}
        <div className="absolute inset-0 skeleton-shimmer opacity-30 rounded-xl" />
        {/* Fake bars */}
        {[55, 72, 48, 88, 65, 80, 60, 92, 70, 85].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-md relative overflow-hidden"
            style={{ height: `${h}%`, background: 'rgba(22,163,74,0.08)' }}
          >
            <div className="absolute inset-0 skeleton-shimmer" />
          </div>
        ))}
        {/* X-axis line */}
        <div className="absolute bottom-4 left-4 right-4 h-px bg-gray-200" />
      </div>
      {/* Legend */}
      <div className="flex items-center gap-4 mt-3">
        {[80, 60].map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <SkeletonBox className="w-3 h-3 rounded-full" />
            <SkeletonBox className={`h-3 w-${w === 80 ? '20' : '16'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Pie / donut chart skeleton ────────────────────────────────────────────────
export function DonutChartSkeleton() {
  return (
    <div className="card p-6 h-full">
      <div className="mb-4 space-y-2">
        <SkeletonBox className="h-5 w-28" />
        <SkeletonBox className="h-3 w-40" />
      </div>
      <div className="flex items-center justify-center" style={{ height: 200 }}>
        <div className="relative w-44 h-44">
          {/* Outer ring shimmer */}
          <div className="absolute inset-0 rounded-full skeleton-shimmer opacity-40" />
          {/* Donut hole */}
          <div className="absolute inset-[28px] rounded-full bg-white" />
          {/* Center text placeholder */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <SkeletonBox className="h-5 w-10" />
            <SkeletonBox className="h-3 w-14" />
          </div>
        </div>
      </div>
      <div className="space-y-2 mt-2">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SkeletonBox className="w-2.5 h-2.5 rounded-full" />
              <SkeletonBox className="h-3 w-20" />
            </div>
            <div className="flex items-center gap-2">
              <SkeletonBox className="h-1.5 w-20 rounded-full" />
              <SkeletonBox className="h-3 w-6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Table skeleton ────────────────────────────────────────────────────────────
export function TableSkeleton({ rows = 5, cols = 8 }: { rows?: number; cols?: number }) {
  const colWidths = ['w-16', 'w-20', 'w-28', 'w-14', 'w-16', 'w-16', 'w-14', 'w-6'];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-green-50/70 border-b border-green-100">
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-4 py-3">
                <SkeletonBox className={`h-3 ${colWidths[i] || 'w-16'}`} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-green-50">
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c} className="px-4 py-3">
                  {c === 3 || c === 5 ? (
                    <SkeletonBox className={`h-5 rounded-full ${colWidths[c] || 'w-16'}`} />
                  ) : (
                    <SkeletonBox className={`h-3 ${colWidths[c] || 'w-16'}`} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Activity feed skeleton ────────────────────────────────────────────────────
export function ActivityFeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-xl">
          <SkeletonBox className="w-8 h-8 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBox className="h-4 w-3/4" />
            <SkeletonBox className="h-3 w-1/2" />
            <SkeletonBox className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── AI Analysis result skeleton ───────────────────────────────────────────────
export function AIAnalysisResultSkeleton() {
  return (
    <div className="card p-4 sm:p-6 border-l-4 border-l-green-200 animate-pulse-subtle">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-5">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <SkeletonBox className="h-4 w-24 rounded-full" />
            <SkeletonBox className="h-3 w-16" />
          </div>
          <SkeletonBox className="h-7 w-56" />
          <SkeletonBox className="h-4 w-40" />
        </div>
        <div className="flex gap-2 shrink-0">
          <SkeletonBox className="w-9 h-9 rounded-xl" />
          <SkeletonBox className="w-9 h-9 rounded-xl" />
        </div>
      </div>

      {/* Confidence + Severity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="bg-green-50 rounded-2xl p-4 border border-green-100 space-y-2">
          <SkeletonBox className="h-3 w-20" />
          <SkeletonBox className="h-9 w-20" />
          <SkeletonBox className="h-1.5 w-full rounded-full" />
        </div>
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 space-y-2">
          <SkeletonBox className="h-3 w-16" />
          <SkeletonBox className="h-9 w-20" />
          <div className="flex items-center gap-2">
            <SkeletonBox className="h-1.5 flex-1 rounded-full" />
            <SkeletonBox className="h-5 w-20 rounded-full" />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-5 space-y-2">
        <SkeletonBox className="h-3 w-24" />
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 space-y-1.5">
          <SkeletonBox className="h-3 w-full" />
          <SkeletonBox className="h-3 w-5/6" />
          <SkeletonBox className="h-3 w-4/5" />
        </div>
      </div>

      {/* Treatments */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 space-y-2">
          <div className="flex items-center gap-2">
            <SkeletonBox className="w-6 h-6 rounded-lg" />
            <SkeletonBox className="h-3 w-28" />
          </div>
          <SkeletonBox className="h-3 w-full" />
          <SkeletonBox className="h-3 w-4/5" />
          <SkeletonBox className="h-3 w-3/4" />
        </div>
        <div className="bg-green-50 rounded-2xl p-4 border border-green-100 space-y-2">
          <div className="flex items-center gap-2">
            <SkeletonBox className="w-6 h-6 rounded-lg" />
            <SkeletonBox className="h-3 w-24" />
          </div>
          <SkeletonBox className="h-3 w-full" />
          <SkeletonBox className="h-3 w-4/5" />
          <SkeletonBox className="h-3 w-3/4" />
        </div>
      </div>

      {/* Prevention tips */}
      <div className="space-y-2">
        <SkeletonBox className="h-3 w-36" />
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-start gap-2">
            <SkeletonBox className="w-5 h-5 rounded-full shrink-0 mt-0.5" />
            <SkeletonBox className={`h-3 ${i === 1 ? 'w-full' : i === 2 ? 'w-5/6' : 'w-4/5'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Analyzing progress skeleton (during AI fetch) ─────────────────────────────
export function AnalyzingLoader({ statusText = 'AI বিশ্লেষণ চলছে...', progress = 60 }: { statusText?: string; progress?: number }) {
  return (
    <div className="card p-6 sm:p-8 flex flex-col items-center text-center gap-5">
      {/* Animated crop icon */}
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full bg-green-100 animate-ping opacity-30" />
        <div className="absolute inset-2 rounded-full bg-green-100 animate-ping opacity-20" style={{ animationDelay: '0.3s' }} />
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-inner">
          <svg className="w-10 h-10 text-green-600 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm0 0c0 4.97-4.03 9-9 9" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9m0 0l-3-3m3 3l3-3" />
          </svg>
        </div>
      </div>

      {/* Status text */}
      <div className="space-y-1">
        <p className="text-base font-bold text-gray-800">{statusText}</p>
        <p className="text-sm text-gray-400">Gemini AI ফসলের রোগ বিশ্লেষণ করছে</p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
          <span>অগ্রগতি</span>
          <span className="font-mono font-semibold text-green-600">{progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-700 ease-out relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-slide" />
          </div>
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {[
          { label: 'ছবি আপলোড', done: progress >= 20 },
          { label: 'AI বিশ্লেষণ', done: progress >= 60 },
          { label: 'পরামর্শ তৈরি', done: progress >= 85 },
          { label: 'সংরক্ষণ', done: progress >= 100 },
        ].map((step, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-500 ${
              step.done ? 'bg-green-500' : 'bg-gray-200'
            }`}>
              {step.done ? (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
              )}
            </div>
            <span className={`text-xs font-medium transition-colors duration-300 ${step.done ? 'text-green-600' : 'text-gray-400'}`}>
              {step.label}
            </span>
            {i < 3 && <div className={`w-4 h-px transition-colors duration-500 ${step.done ? 'bg-green-300' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>
    </div>
  );
}
