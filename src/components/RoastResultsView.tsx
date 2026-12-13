import {
  CheckCircle2,
  RotateCcw,
  Share2,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { RoastResult } from '../types/roast';

interface RoastResultsViewProps {
  result: RoastResult;
  onFixMyAd: () => void;
  onShareRoast: () => void;
  onTryAnotherAd: () => void;
  isFixOpen: boolean;
}

export function RoastResultsView({
  result,
  onFixMyAd,
  onShareRoast,
  onTryAnotherAd,
  isFixOpen,
}: RoastResultsViewProps) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const durationMs = 750;
    const start = performance.now();
    const target = result.overallScore;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(target * eased * 10) / 10);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [result.overallScore, result.id]);

  return (
    <section
      id="roast-report"
      className="border-b border-[#FBF6EE]/10 bg-[#120E0E] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] shadow-2xl sm:p-10"
        >
          {/* Header & Score Card */}
          <div className="grid gap-8 border-b border-[#161212]/10 pb-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold tracking-wide text-[#E63946]">
                YOUR AD HAS BEEN ROASTED 🔥
              </p>
              <h2 className="font-display mt-2 text-balance text-2xl font-extrabold leading-tight text-[#161212] sm:text-3xl">
                “{result.verdict}”
              </h2>
              <p className="mt-3 text-xs text-[#73655E]">
                {result.isTextOnly
                  ? 'Text-only ad evaluation · Visual presentation marked as not assessed'
                  : 'Full creative evaluation · Visuals + copy assessed'}
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl bg-[#161212] p-6 text-center text-[#FBF6EE]">
                <p className="text-xs font-semibold tracking-wide text-[#D6C9BE]">
                  CREATIVE SCORE
                </p>
                <div className="mt-2 flex items-baseline justify-center gap-1.5">
                  <span
                    data-testid="overall-score"
                    className="font-display font-mono-tabular text-5xl font-extrabold text-[#FF6B2C] sm:text-6xl"
                  >
                    {displayScore.toFixed(1)}
                  </span>
                  <span className="font-display text-2xl font-bold text-[#9C8E85]">
                    / 10
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[#9C8E85]">
                  Creative craft score only
                </p>
              </div>
            </div>
          </div>

          {/* The Roast Quote */}
          <div className="mt-8 rounded-2xl bg-[#161212] p-6 text-[#FBF6EE] sm:p-7">
            <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
              THE ROAST
            </p>
            <p className="font-display mt-2 text-xl font-bold leading-snug text-[#FBF6EE] sm:text-2xl">
              “{result.roastLine}”
            </p>
          </div>

          {/* What Works & What Needs Work */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-[#EFE6D8] p-6">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#15803D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WHAT WORKS</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#161212]">
                {result.worksWell.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular mt-0.5 text-xs font-bold text-[#15803D]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#EFE6D8] p-6">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#B91C1C]">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WHAT NEEDS WORK</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#161212]">
                {result.needsWork.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular mt-0.5 text-xs font-bold text-[#E63946]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Category-wise Rubric Breakdown */}
          <div className="mt-8 border-t border-[#161212]/10 pt-8">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#73655E]">
                  SCORE BREAKDOWN
                </p>
                <h3 className="font-display mt-1 text-xl font-extrabold text-[#161212]">
                  Rubric Category Scores
                </h3>
              </div>
              <p className="text-xs text-[#73655E]">
                Weighted creative rubric (total 100%)
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#161212]/10 bg-[#F4ECE0] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#161212]">
                        {cat.name}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#73655E]">
                        {cat.weight}%
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      {cat.assessed && cat.score !== null ? (
                        <span className="font-display font-mono-tabular text-2xl font-extrabold text-[#E63946]">
                          {cat.score.toFixed(1)}
                          <span className="text-sm font-semibold text-[#73655E]">
                            /10
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs font-bold uppercase tracking-wide text-[#73655E]">
                          Not Assessed
                        </span>
                      )}
                    </div>

                    {cat.assessed && cat.score !== null && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2D6C5]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#E63946] to-[#FF6B2C]"
                          style={{ width: `${Math.min(100, cat.score * 10)}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#5C5049]">
                    {cat.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Preview of Better Version */}
          <div className="mt-8 rounded-2xl border border-[#161212]/10 bg-[#EFE6D8] p-6">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#E63946]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>THE BETTER VERSION — PREVIEW</span>
            </div>
            <p className="font-display mt-2 text-lg font-extrabold text-[#161212]">
              {result.improvedHeadline}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#3D342F]">
              {result.improvedCopy}
            </p>
            <p className="mt-3 text-xs font-bold text-[#E63946]">
              Suggested CTA: {result.improvedCta}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#161212]/10 pt-6">
            <button
              type="button"
              onClick={onFixMyAd}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B2C] px-6 py-3 text-sm font-bold text-[#FBF6EE] shadow-md transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {isFixOpen ? 'Viewing Fix My Ad' : 'Fix My Ad'}
            </button>

            <button
              type="button"
              onClick={onShareRoast}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#161212] px-6 py-3 text-sm font-bold text-[#FBF6EE] transition-colors hover:bg-[#2C2424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share Your Roast
            </button>

            <button
              type="button"
              onClick={onTryAnotherAd}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[#161212]/20 bg-transparent px-5 py-3 text-sm font-semibold text-[#161212] transition-colors hover:bg-[#161212]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try Another Ad
            </button>
          </div>

          {/* Honest Disclaimer */}
          <p className="mt-5 text-xs leading-relaxed text-[#73655E]">
            {result.disclaimer}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
