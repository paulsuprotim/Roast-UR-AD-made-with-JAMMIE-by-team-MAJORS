import type {
  CategoryScore,
  InputMode,
  RoastResult,
  RubricCategoryId,
} from '../types/roast';

export interface RubricDefinition {
  id: RubricCategoryId;
  name: string;
  weight: number;
}

export const AD_ROAST_RUBRIC: readonly RubricDefinition[] = [
  { id: 'hook', name: 'Attention-grabbing hook', weight: 25 },
  { id: 'clarity', name: 'Message clarity', weight: 20 },
  { id: 'relevance', name: 'Audience relevance', weight: 20 },
  { id: 'visual', name: 'Visual presentation', weight: 15 },
  { id: 'cta', name: 'Call-to-action', weight: 20 },
] as const;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export const CREATIVE_QUALITY_DISCLAIMER =
  'This score evaluates creative craft and persuasion clarity only. It does not measure or guarantee actual campaign performance, clicks, or sales.';

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 5;
  const clamped = Math.min(10, Math.max(0, value));
  return Math.round(clamped * 10) / 10;
}

export function computeWeightedOverallScore(
  categories: CategoryScore[],
  isTextOnly: boolean
): number {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const cat of categories) {
    if (isTextOnly && cat.id === 'visual') {
      continue;
    }
    if (!cat.assessed || cat.score === null) {
      continue;
    }
    weightedSum += clampScore(cat.score) * cat.weight;
    totalWeight += cat.weight;
  }

  if (totalWeight <= 0) {
    return 0;
  }

  const normalized = weightedSum / totalWeight;
  return Math.round(normalized * 10) / 10;
}

export interface RawGeminiCategoryInput {
  id?: string;
  score?: number | null;
  explanation?: string;
}

export interface RawGeminiRoastPayload {
  verdict?: string;
  roastLine?: string;
  worksWell?: string[];
  needsWork?: string[];
  categories?: RawGeminiCategoryInput[];
  improvedHeadline?: string;
  improvedCopy?: string;
  improvedCta?: string;
  creativeDirection?: string;
  whatChangedSummary?: string;
}

export function normalizeRoastResult(
  raw: RawGeminiRoastPayload,
  inputMode: InputMode,
  id: string,
  createdAt = new Date().toISOString()
): RoastResult {
  const isTextOnly = inputMode === 'copy';
  const rawMap = new Map<string, RawGeminiCategoryInput>();
  if (Array.isArray(raw.categories)) {
    for (const item of raw.categories) {
      if (item && typeof item.id === 'string') {
        rawMap.set(item.id.toLowerCase(), item);
      }
    }
  }

  const categories: CategoryScore[] = AD_ROAST_RUBRIC.map((def) => {
    if (isTextOnly && def.id === 'visual') {
      return {
        id: def.id,
        name: def.name,
        weight: def.weight,
        assessed: false,
        score: null,
        explanation:
          'Not assessed — text-only submission. Upload an ad image to evaluate visual hierarchy, contrast, and layout.',
      };
    }

    const matched = rawMap.get(def.id);
    const numericScore =
      matched && typeof matched.score === 'number'
        ? clampScore(matched.score)
        : 6;
    const explanation =
      matched && typeof matched.explanation === 'string' && matched.explanation.trim()
        ? matched.explanation.trim()
        : 'Evaluated based on creative clarity and impact.';

    return {
      id: def.id,
      name: def.name,
      weight: def.weight,
      assessed: true,
      score: numericScore,
      explanation,
    };
  });

  const overallScore = computeWeightedOverallScore(categories, isTextOnly);

  const worksWellRaw = Array.isArray(raw.worksWell)
    ? raw.worksWell.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const needsWorkRaw = Array.isArray(raw.needsWork)
    ? raw.needsWork.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const worksWell: [string, string] = [
    worksWellRaw[0] || 'Clear core product or offer focus.',
    worksWellRaw[1] || 'Readable structure for quick mobile scanning.',
  ];

  const needsWork: [string, string] = [
    needsWorkRaw[0] || 'Opening hook needs a sharper pattern interrupt.',
    needsWorkRaw[1] || 'Call-to-action could communicate clearer next-step value.',
  ];

  return {
    id,
    createdAt,
    inputMode,
    isTextOnly,
    overallScore,
    verdict:
      raw.verdict?.trim() ||
      'Solid foundation, but the hook and punchline need sharper contrast.',
    roastLine:
      raw.roastLine?.trim() ||
      'This ad is playing it so safe it practically asked permission before scrolling past.',
    worksWell,
    needsWork,
    categories,
    improvedHeadline:
      raw.improvedHeadline?.trim() || 'Stop scrolling — meet your new daily upgrade.',
    improvedCopy:
      raw.improvedCopy?.trim() ||
      'Lead with the real customer payoff in the first line, back it up with one concrete detail, and close with a specific action.',
    improvedCta: raw.improvedCta?.trim() || 'See How It Works',
    creativeDirection:
      raw.creativeDirection?.trim() ||
      'Pair a tight focal product shot with high-contrast headline typography and generous breathing room around the CTA.',
    whatChangedSummary:
      raw.whatChangedSummary?.trim() ||
      'Replaced generic framing with a sharper benefit-led hook, tighter body rhythm, and a direct, low-friction call to action.',
    disclaimer: CREATIVE_QUALITY_DISCLAIMER,
  };
}

export interface SubmissionValidationParams {
  mode: InputMode;
  copy: string;
  hasImage: boolean;
  mimeType?: string | null;
  fileSizeBytes?: number | null;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateAdSubmission(
  params: SubmissionValidationParams
): ValidationResult {
  const trimmedCopy = params.copy.trim();

  if (params.hasImage) {
    if (
      params.mimeType &&
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        params.mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return {
        valid: false,
        error: 'Please upload a JPG, PNG, or WEBP image file.',
      };
    }

    if (
      typeof params.fileSizeBytes === 'number' &&
      params.fileSizeBytes > MAX_IMAGE_SIZE_BYTES
    ) {
      return {
        valid: false,
        error: 'Image file must be 8 MB or smaller.',
      };
    }
  }

  if (params.mode === 'image' && !params.hasImage) {
    return {
      valid: false,
      error: 'Upload an advertisement image (JPG, PNG, or WEBP) to continue.',
    };
  }

  if (params.mode === 'copy' && trimmedCopy.length < 5) {
    return {
      valid: false,
      error: 'Paste at least a few words of advertisement copy to roast.',
    };
  }

  if (params.mode === 'both' && (!params.hasImage || trimmedCopy.length < 5)) {
    return {
      valid: false,
      error:
        'Provide both an advertisement image and advertisement copy, or switch modes above.',
    };
  }

  if (!params.hasImage && trimmedCopy.length < 5) {
    return {
      valid: false,
      error: 'Add an advertisement image or paste your ad copy first.',
    };
  }

  return { valid: true };
}
