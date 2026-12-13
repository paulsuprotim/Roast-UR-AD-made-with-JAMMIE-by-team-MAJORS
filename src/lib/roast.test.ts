import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWeightedOverallScore,
  normalizeRoastResult,
  validateAdSubmission,
} from './rubric';
import {
  buildReferralUrl,
  extractReferralCodeFromSearch,
  recordUniqueReferralCompletion,
  recordUniqueReferralVisit,
} from './referral';
import type { CategoryScore } from '../types/roast';

test('computeWeightedOverallScore averages all 5 categories for image/both ads', () => {
  const categories: CategoryScore[] = [
    { id: 'hook', name: 'Hook', weight: 25, assessed: true, score: 8, explanation: 'Good' },
    { id: 'clarity', name: 'Clarity', weight: 20, assessed: true, score: 7, explanation: 'Good' },
    { id: 'relevance', name: 'Relevance', weight: 20, assessed: true, score: 6, explanation: 'Ok' },
    { id: 'visual', name: 'Visual', weight: 15, assessed: true, score: 8, explanation: 'Sharp' },
    { id: 'cta', name: 'CTA', weight: 20, assessed: true, score: 5, explanation: 'Weak' },
  ];
  // (8*25 + 7*20 + 6*20 + 8*15 + 5*20) / 100 = (200+140+120+120+100)/100 = 6.8
  assert.equal(computeWeightedOverallScore(categories, false), 6.8);
});

test('computeWeightedOverallScore ignores visual presentation for text-only ads', () => {
  const categories: CategoryScore[] = [
    { id: 'hook', name: 'Hook', weight: 25, assessed: true, score: 8.5, explanation: 'Strong' },
    { id: 'clarity', name: 'Clarity', weight: 20, assessed: true, score: 8.5, explanation: 'Clear' },
    { id: 'relevance', name: 'Relevance', weight: 20, assessed: true, score: 8.5, explanation: 'Targeted' },
    { id: 'visual', name: 'Visual', weight: 15, assessed: false, score: null, explanation: 'Not assessed' },
    { id: 'cta', name: 'CTA', weight: 20, assessed: true, score: 8.5, explanation: 'Direct' },
  ];
  assert.equal(computeWeightedOverallScore(categories, true), 8.5);
});

test('normalizeRoastResult marks visual presentation unassessed on text-only submissions', () => {
  const result = normalizeRoastResult(
    {
      verdict: 'Punchy copy',
      roastLine: 'Funny roast',
      worksWell: ['A', 'B'],
      needsWork: ['C', 'D'],
      categories: [
        { id: 'hook', score: 9, explanation: 'Great' },
        { id: 'visual', score: 10, explanation: 'Should be ignored' },
      ],
    },
    'copy',
    'test-1'
  );
  const visual = result.categories.find((c) => c.id === 'visual');
  assert.equal(result.isTextOnly, true);
  assert.equal(visual?.assessed, false);
  assert.equal(visual?.score, null);
  assert.match(visual?.explanation ?? '', /Not assessed/i);
});

test('validateAdSubmission enforces mode, mime type, and size limits', () => {
  assert.equal(
    validateAdSubmission({
      mode: 'image',
      copy: '',
      hasImage: false,
    }).valid,
    false
  );
  assert.equal(
    validateAdSubmission({
      mode: 'image',
      copy: '',
      hasImage: true,
      mimeType: 'image/gif',
      fileSizeBytes: 1024,
    }).valid,
    false
  );
  assert.equal(
    validateAdSubmission({
      mode: 'copy',
      copy: 'Buy great coffee today with 20% off your first bag.',
      hasImage: false,
    }).valid,
    true
  );
  assert.equal(
    validateAdSubmission({
      mode: 'both',
      copy: 'Fresh beans roasted daily.',
      hasImage: true,
      mimeType: 'image/webp',
      fileSizeBytes: 2048,
    }).valid,
    true
  );
});

test('referral URL parsing and unique visit/completion deduplication', () => {
  assert.equal(extractReferralCodeFromSearch('?ref=MAJORS26'), 'MAJORS26');
  assert.equal(extractReferralCodeFromSearch('?foo=bar'), null);
  assert.equal(
    buildReferralUrl('https://ad-roast.example/', 'TEST99'),
    'https://ad-roast.example/?ref=TEST99'
  );

  let state: { visitedCodes: string[]; completedCodes: string[] } = {
    visitedCodes: [],
    completedCodes: [],
  };
  const firstVisit = recordUniqueReferralVisit(state, 'CODE1');
  assert.equal(firstVisit.isNewVisit, true);
  state = firstVisit.nextState;

  const repeatVisit = recordUniqueReferralVisit(state, 'CODE1');
  assert.equal(repeatVisit.isNewVisit, false);

  const firstCompletion = recordUniqueReferralCompletion(state, 'CODE1');
  assert.equal(firstCompletion.isNewCompletion, true);
  state = firstCompletion.nextState;

  const repeatCompletion = recordUniqueReferralCompletion(state, 'CODE1');
  assert.equal(repeatCompletion.isNewCompletion, false);
});
