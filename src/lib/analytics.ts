import type { AnalyticsEventName } from '../types/roast';

export interface TrackedEventRecord {
  id: string;
  name: AnalyticsEventName;
  timestamp: string;
  meta?: Record<string, string | number | boolean>;
}

export interface AnalyticsSummary {
  mode: 'local-demo' | 'backend';
  totalVisitors: number;
  adSubmissions: number;
  completedRoasts: number;
  completionRatePct: number;
  averageCreativeScore: number | null;
  shareClicks: number;
  resultDownloads: number;
  referralVisits: number;
  referralCompletions: number;
  jammieWebsiteClicks: number;
  waitlistClicks: number;
  recentEvents: TrackedEventRecord[];
}

export interface AnalyticsProvider {
  readonly mode: 'local-demo' | 'backend';
  track(
    name: AnalyticsEventName,
    meta?: Record<string, string | number | boolean>
  ): void;
  getSummary(): AnalyticsSummary;
  resetDemoMetrics(): void;
}

const STORAGE_EVENTS_KEY = 'ad_roast_demo_events_v1';
const STORAGE_VISITOR_KEY = 'ad_roast_demo_visitor_counted_v1';
const STORAGE_SCORES_KEY = 'ad_roast_demo_scores_v1';
const STORAGE_REFERRAL_KEY = 'ad_roast_referral_state_v1';

interface StoredLocalMetrics {
  visitorCounted: boolean;
  events: TrackedEventRecord[];
  scores: number[];
}

function readLocalMetrics(): StoredLocalMetrics {
  if (typeof window === 'undefined') {
    return { visitorCounted: false, events: [], scores: [] };
  }
  try {
    const rawEvents = window.localStorage.getItem(STORAGE_EVENTS_KEY);
    const rawScores = window.localStorage.getItem(STORAGE_SCORES_KEY);
    const visitorCounted =
      window.localStorage.getItem(STORAGE_VISITOR_KEY) === '1';

    const events: TrackedEventRecord[] = rawEvents ? JSON.parse(rawEvents) : [];
    const scores: number[] = rawScores ? JSON.parse(rawScores) : [];
    return {
      visitorCounted,
      events: Array.isArray(events) ? events : [],
      scores: Array.isArray(scores) ? scores : [],
    };
  } catch {
    return { visitorCounted: false, events: [], scores: [] };
  }
}

function writeLocalMetrics(data: StoredLocalMetrics): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_EVENTS_KEY,
      JSON.stringify(data.events.slice(-200))
    );
    window.localStorage.setItem(
      STORAGE_SCORES_KEY,
      JSON.stringify(data.scores.slice(-100))
    );
    if (data.visitorCounted) {
      window.localStorage.setItem(STORAGE_VISITOR_KEY, '1');
    } else {
      window.localStorage.removeItem(STORAGE_VISITOR_KEY);
    }
  } catch {
    // Ignore quota errors in restricted browsers
  }
}

export class LocalDemoAnalyticsProvider implements AnalyticsProvider {
  readonly mode = 'local-demo' as const;

  track(
    name: AnalyticsEventName,
    meta?: Record<string, string | number | boolean>
  ): void {
    const current = readLocalMetrics();
    const record: TrackedEventRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      timestamp: new Date().toISOString(),
      meta,
    };

    const nextScores = [...current.scores];
    if (
      name === 'roast_completed' &&
      meta &&
      typeof meta.overallScore === 'number' &&
      Number.isFinite(meta.overallScore)
    ) {
      nextScores.push(meta.overallScore);
    }

    const visitorCounted = current.visitorCounted || name === 'page_view';

    writeLocalMetrics({
      visitorCounted,
      events: [...current.events, record],
      scores: nextScores,
    });
  }

  getSummary(): AnalyticsSummary {
    const { visitorCounted, events, scores } = readLocalMetrics();

    const countOf = (eventName: AnalyticsEventName) =>
      events.filter((e) => e.name === eventName).length;

    const adSubmissions = countOf('ad_submitted');
    const completedRoasts = countOf('roast_completed');
    const completionRatePct =
      adSubmissions > 0
        ? Math.round((completedRoasts / adSubmissions) * 100)
        : 0;

    const averageCreativeScore =
      scores.length > 0
        ? Math.round(
            (scores.reduce((sum, s) => sum + s, 0) / scores.length) * 10
          ) / 10
        : null;

    return {
      mode: 'local-demo',
      totalVisitors: visitorCounted ? 1 : 0,
      adSubmissions,
      completedRoasts,
      completionRatePct,
      averageCreativeScore,
      shareClicks: countOf('share_clicked'),
      resultDownloads: countOf('result_downloaded'),
      referralVisits: countOf('referral_visit'),
      referralCompletions: countOf('referral_roast_completed'),
      jammieWebsiteClicks: countOf('jammie_website_clicked'),
      waitlistClicks: countOf('waitlist_clicked'),
      recentEvents: [...events].reverse().slice(0, 12),
    };
  }

  resetDemoMetrics(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_EVENTS_KEY);
      window.localStorage.removeItem(STORAGE_VISITOR_KEY);
      window.localStorage.removeItem(STORAGE_SCORES_KEY);
      window.localStorage.removeItem(STORAGE_REFERRAL_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export const analyticsService: AnalyticsProvider =
  new LocalDemoAnalyticsProvider();

export function loadReferralStorageState(): {
  visitedCodes: string[];
  completedCodes: string[];
} {
  if (typeof window === 'undefined') {
    return { visitedCodes: [], completedCodes: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_REFERRAL_KEY);
    if (!raw) return { visitedCodes: [], completedCodes: [] };
    const parsed = JSON.parse(raw);
    return {
      visitedCodes: Array.isArray(parsed.visitedCodes)
        ? parsed.visitedCodes
        : [],
      completedCodes: Array.isArray(parsed.completedCodes)
        ? parsed.completedCodes
        : [],
    };
  } catch {
    return { visitedCodes: [], completedCodes: [] };
  }
}

export function saveReferralStorageState(state: {
  visitedCodes: string[];
  completedCodes: string[];
}): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_REFERRAL_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}
