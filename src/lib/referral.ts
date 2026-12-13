export const REFERRAL_SHARE_MESSAGE =
  'I got my ad roasted by Roast UR AD 🔥 Think yours is better? Try it!';

export function generateReferralId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function extractReferralCodeFromSearch(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('ref');
    if (!raw) return null;
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    return cleaned.length >= 3 && cleaned.length <= 32 ? cleaned : null;
  } catch {
    return null;
  }
}

export function buildReferralUrl(origin: string, referralId: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?ref=${encodeURIComponent(referralId)}`;
}

export function buildWhatsAppShareUrl(shareUrl: string, score: number): string {
  const text = `${REFERRAL_SHARE_MESSAGE} (Score: ${score.toFixed(1)}/10) ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildLinkedInShareUrl(shareUrl: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
}

export interface ReferralTrackerState {
  visitedCodes: string[];
  completedCodes: string[];
}

export function recordUniqueReferralVisit(
  state: ReferralTrackerState,
  code: string
): { nextState: ReferralTrackerState; isNewVisit: boolean } {
  if (!code || state.visitedCodes.includes(code)) {
    return { nextState: state, isNewVisit: false };
  }
  return {
    nextState: {
      ...state,
      visitedCodes: [...state.visitedCodes, code],
    },
    isNewVisit: true,
  };
}

export function recordUniqueReferralCompletion(
  state: ReferralTrackerState,
  code: string | null
): { nextState: ReferralTrackerState; isNewCompletion: boolean } {
  if (!code || state.completedCodes.includes(code)) {
    return { nextState: state, isNewCompletion: false };
  }
  return {
    nextState: {
      ...state,
      completedCodes: [...state.completedCodes, code],
    },
    isNewCompletion: true,
  };
}
