import { BarChart3, RotateCcw, X } from 'lucide-react';
import type { AnalyticsSummary } from '../lib/analytics';

interface AnalyticsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  summary: AnalyticsSummary;
  onReset: () => void;
}

export function AnalyticsDrawer({
  isOpen,
  onClose,
  summary,
  onReset,
}: AnalyticsDrawerProps) {
  if (!isOpen) return null;

  const metrics: Array<{ label: string; value: string; note?: string }> = [
    {
      label: 'Visitors (this browser)',
      value: String(summary.totalVisitors),
    },
    {
      label: 'Ad Submissions',
      value: String(summary.adSubmissions),
    },
    {
      label: 'Completed Roasts',
      value: String(summary.completedRoasts),
    },
    {
      label: 'Completion Rate',
      value: `${summary.completionRatePct}%`,
    },
    {
      label: 'Average Creative Score',
      value:
        summary.averageCreativeScore !== null
          ? `${summary.averageCreativeScore.toFixed(1)} / 10`
          : '—',
    },
    {
      label: 'Share Clicks & PNG Downloads',
      value: `${summary.shareClicks} / ${summary.resultDownloads}`,
    },
    {
      label: 'Unique Referral Visits',
      value: String(summary.referralVisits),
    },
    {
      label: 'Referral Roast Completions',
      value: String(summary.referralCompletions),
    },
    {
      label: 'Jammie Outbound CTA Clicks',
      value: `${summary.jammieWebsiteClicks + summary.waitlistClicks}`,
      note: 'Outbound clicks only — does not verify Jammie visits or waitlist joins.',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="analytics-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#161212]/10 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#E63946]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              LOCAL DEMO MODE ANALYTICS
            </p>
            <h2
              id="analytics-dialog-title"
              className="font-display mt-1 text-2xl font-extrabold text-[#161212]"
            >
              Session Event Telemetry
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close analytics view"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#161212]/15 text-[#161212] transition-colors hover:bg-[#EFE6D8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 rounded-2xl bg-[#EFE6D8] p-4 text-xs leading-relaxed text-[#5C5049]">
          <strong className="text-[#161212]">Local Demo Mode:</strong> These counts reflect real events triggered in your own browser storage only. No shared multi-user database or backend analytics service is connected yet, and outbound Jammie link clicks do not prove external website visits or confirmed waitlist signups.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-[#161212]/10 bg-[#F4ECE0] p-4"
            >
              <p className="text-xs font-semibold text-[#5C5049]">
                {metric.label}
              </p>
              <p className="font-display font-mono-tabular mt-1.5 text-2xl font-extrabold text-[#161212]">
                {metric.value}
              </p>
              {metric.note && (
                <p className="mt-1 text-[11px] leading-snug text-[#73655E]">
                  {metric.note}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-[#161212]/10 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wide text-[#5C5049]">
              RECENT TRACKED EVENTS ({summary.recentEvents.length})
            </h3>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#161212]/15 px-3 py-1.5 text-xs font-semibold text-[#161212] hover:bg-[#EFE6D8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Local Counts
            </button>
          </div>

          {summary.recentEvents.length === 0 ? (
            <p className="text-xs text-[#73655E]">
              No events recorded yet in this browser.
            </p>
          ) : (
            <ul className="max-h-44 space-y-1.5 overflow-y-auto rounded-2xl bg-[#161212] p-3 font-mono-tabular text-xs text-[#FBF6EE]">
              {summary.recentEvents.map((evt) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between gap-4 border-b border-[#FBF6EE]/10 pb-1 last:border-b-0 last:pb-0"
                >
                  <span className="text-[#FF6B2C]">{evt.name}</span>
                  <span className="text-[#9C8E85]">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
