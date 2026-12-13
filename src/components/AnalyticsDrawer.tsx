import { BarChart3, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AnalyticsSummary } from '../lib/analytics';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';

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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="analytics-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="perspective-stage fixed inset-0 z-50 flex items-center justify-center bg-[#0D0F12]/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, rotateX: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
            className="lift-stage max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] border border-[#E3E5E8] bg-[#FFFFFF] p-6 text-[#0D0F12] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E3E5E8] pb-4">
              <div>
                <p className="flex items-center gap-1.5 font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  LOCAL DEMO MODE ANALYTICS
                </p>
                <h2
                  id="analytics-dialog-title"
                  className="font-display mt-1 text-3xl font-black uppercase tracking-tight text-[#0D0F12]"
                >
                  Session Event Telemetry
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close analytics view"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D9DCE1] text-[#0D0F12] transition-colors hover:bg-[#F3F4F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 rounded-2xl border border-[#E3E5E8] bg-[#FFF4E2] p-4 text-xs leading-relaxed text-[#474C55]">
              <strong className="text-[#0D0F12]">Local Demo Mode:</strong> These counts reflect real events triggered in your own browser storage only. No shared multi-user database or backend analytics service is connected yet, and outbound Jammie link clicks do not prove external website visits or confirmed waitlist signups.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-4"
                >
                  <p className="text-xs font-semibold text-[#474C55]">
                    {metric.label}
                  </p>
                  <p className="font-display font-mono-tabular mt-1.5 text-3xl font-black text-[#0D0F12]">
                    {metric.value}
                  </p>
                  {metric.note && (
                    <p className="mt-1 text-[11px] leading-snug text-[#696F79]">
                      {metric.note}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#E3E5E8] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#474C55]">
                  RECENT TRACKED EVENTS ({summary.recentEvents.length})
                </h3>
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9DCE1] px-3 py-1.5 text-xs font-semibold text-[#0D0F12] hover:bg-[#F3F4F6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Local Counts
                </button>
              </div>

              {summary.recentEvents.length === 0 ? (
                <p className="text-xs text-[#696F79]">
                  No events recorded yet in this browser.
                </p>
              ) : (
                <ul className="max-h-44 space-y-1.5 overflow-y-auto rounded-2xl bg-[#3A1B4A] p-3 font-mono-tabular text-xs text-[#FFF4E2]">
                  {summary.recentEvents.map((evt) => (
                    <li
                      key={evt.id}
                      className="flex items-center justify-between gap-4 border-b border-white/10 pb-1 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[#F28C1B]">{evt.name}</span>
                      <span className="text-[#FFB3C4]">
                        {new Date(evt.timestamp).toLocaleTimeString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
