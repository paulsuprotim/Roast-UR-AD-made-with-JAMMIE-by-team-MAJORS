import {
  CheckCircle2,
  RotateCcw,
  Share2,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS, JAMMIE_STAGGER } from '../lib/motion';
import type { RoastResult } from '../types/roast';
import { Tilt3DCard } from './Tilt3DCard';

interface RoastResultsViewProps {
  result: RoastResult;
  onFixMyAd: () => void;
  onShareRoast: () => void;
  onTryAnotherAd: () => void;
  isFixOpen: boolean;
}

const JAR_CONFETTI_BITS = [
  { x: -78, y: -48, rot: 45, color: '#FFF4E2', delay: 0 },
  { x: 82, y: -44, rot: -60, color: '#F28C1B', delay: 0.04 },
  { x: -64, y: 46, rot: 110, color: '#FFB3C4', delay: 0.08 },
  { x: 68, y: 48, rot: -95, color: '#FFF4E2', delay: 0.03 },
  { x: 0, y: -64, rot: 30, color: '#F28C1B', delay: 0.06 },
  { x: -94, y: 6, rot: 140, color: '#FFB3C4', delay: 0.05 },
  { x: 96, y: -4, rot: -120, color: '#FFF4E2', delay: 0.07 },
  { x: -42, y: -58, rot: 75, color: '#FFB3C4', delay: 0.02 },
  { x: 44, y: -60, rot: -45, color: '#F28C1B', delay: 0.09 },
  { x: -48, y: 58, rot: -30, color: '#FFF4E2', delay: 0.1 },
  { x: 50, y: 56, rot: 85, color: '#F28C1B', delay: 0.05 },
  { x: 18, y: 62, rot: -15, color: '#FFB3C4', delay: 0.08 },
];

export function RoastResultsView({
  result,
  onFixMyAd,
  onShareRoast,
  onTryAnotherAd,
  isFixOpen,
}: RoastResultsViewProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayScore(result.overallScore);
      return;
    }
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
  }, [result.overallScore, result.id, prefersReducedMotion]);

  return (
    <section
      id="roast-report"
      className="studio-stage-bg border-b border-[#E3E5E8] py-12 sm:py-16"
    >
      <div className="perspective-stage mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          key={result.id}
          initial={{ opacity: 0, y: 24, rotateX: 6 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
          className="lift-stage rounded-[24px] border border-[#E3E5E8] bg-[#FFFFFF] p-6 text-[#0D0F12] sm:p-10"
        >
          {/* Header & 3D Score Pedestal Card */}
          <div className="grid gap-8 border-b border-[#E3E5E8] pb-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                YOUR AD HAS BEEN ROASTED 🔥
              </p>
              <h2 className="font-display mt-2 text-balance text-3xl font-black leading-[1.02] text-[#0D0F12] sm:text-4xl lg:text-[2.75rem]">
                “{result.verdict}”
              </h2>
              <p className="mt-3 font-mono-tabular text-xs text-[#696F79]">
                {result.isTextOnly
                  ? 'Text-only ad evaluation · Visual presentation marked as not assessed'
                  : 'Full creative evaluation · Visuals + copy assessed'}
              </p>
            </div>

            <div className="lg:col-span-4">
              <Tilt3DCard maxTilt={9} className="rounded-2xl">
                <div className="shadow-flash preserve-3d relative overflow-hidden rounded-2xl bg-[#D7192F] p-6 text-center text-white">
                  {/* Jammie Jar Confetti — contained strictly inside score pedestal */}
                  {!prefersReducedMotion &&
                    JAR_CONFETTI_BITS.map((bit, i) => (
                      <motion.span
                        key={`${result.id}-confetti-${i}`}
                        aria-hidden="true"
                        initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                        animate={{
                          opacity: [1, 1, 0],
                          x: bit.x,
                          y: bit.y,
                          scale: [0.6, 1.1, 0.7],
                          rotate: bit.rot,
                        }}
                        transition={{
                          duration: 1.15,
                          delay: 0.25 + bit.delay,
                          ease: JAMMIE_CURVES.enter,
                        }}
                        style={{ backgroundColor: bit.color }}
                        className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-2 rounded-xs"
                      />
                    ))}

                  <p className="depth-z-sm font-mono-tabular text-xs font-semibold uppercase tracking-wide text-white/90">
                    Creative Score
                  </p>
                  <div className="depth-z-lg mt-2 flex items-baseline justify-center gap-1.5">
                    <span
                      data-testid="overall-score"
                      className="font-display font-mono-tabular text-6xl font-black text-white sm:text-7xl"
                    >
                      {displayScore.toFixed(1)}
                    </span>
                    <span className="font-display text-3xl font-bold text-white/80">
                      / 10
                    </span>
                  </div>
                  <p className="depth-z-sm mt-2 text-[11px] leading-snug text-white/85">
                    Creative craft score only
                  </p>
                </div>
              </Tilt3DCard>
            </div>
          </div>

          {/* The Roast Quote (Blackcurrant #3A1B4A Callout — zero black) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.1,
              duration: JAMMIE_DURATIONS.enter,
              ease: JAMMIE_CURVES.enter,
            }}
            className="mt-8 rounded-2xl bg-[#3A1B4A] p-6 text-[#FFF4E2] shadow-md sm:p-7"
          >
            <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#F28C1B]">
              The Roast
            </p>
            <p className="font-display mt-2 text-2xl font-extrabold leading-tight text-[#FFF4E2] sm:text-3xl">
              “{result.roastLine}”
            </p>
          </motion.div>

          {/* What Works & What Needs Work */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16, ease: JAMMIE_CURVES.spring }}
              className="rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#1A6B33]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>What Works</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#0D0F12]">
                {result.worksWell.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular mt-0.5 text-xs font-bold text-[#1A6B33]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16, ease: JAMMIE_CURVES.spring }}
              className="rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>What Needs Work</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#0D0F12]">
                {result.needsWork.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular mt-0.5 text-xs font-bold text-[#B3122A]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Category-wise Rubric Breakdown */}
          <div className="mt-8 border-t border-[#E3E5E8] pt-8">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#696F79]">
                  Score Breakdown
                </p>
                <h3 className="font-display mt-1 text-3xl font-black uppercase tracking-tight text-[#0D0F12]">
                  Rubric Category Scores
                </h3>
              </div>
              <p className="font-mono-tabular text-xs text-[#696F79]">
                Weighted creative rubric (total 100%)
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.categories.map((cat, index) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.08 + index * JAMMIE_STAGGER.cards,
                    duration: JAMMIE_DURATIONS.pop,
                    ease: JAMMIE_CURVES.pop,
                  }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className="flex flex-col justify-between rounded-2xl border border-[#E3E5E8] bg-[#FFF4E2]/65 p-4 transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0D0F12]">
                        {cat.name}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#696F79]">
                        {cat.weight}%
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      {cat.assessed && cat.score !== null ? (
                        <span className="font-display font-mono-tabular text-3xl font-black text-[#B3122A]">
                          {cat.score.toFixed(1)}
                          <span className="text-base font-bold text-[#696F79]">
                            /10
                          </span>
                        </span>
                      ) : (
                        <span className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#696F79]">
                          Not Assessed
                        </span>
                      )}
                    </div>

                    {cat.assessed && cat.score !== null && (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E3E5E8]">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            delay: 0.2 + index * JAMMIE_STAGGER.cards,
                            duration: 0.5,
                            ease: JAMMIE_CURVES.settle,
                          }}
                          style={{
                            width: `${Math.min(100, cat.score * 10)}%`,
                            transformOrigin: 'left center',
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-[#D7192F] to-[#F28C1B]"
                        />
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#474C55]">
                    {cat.explanation}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quick Preview of Better Version */}
          <div className="mt-8 rounded-2xl border border-[#E3E5E8] bg-[#FFF4E2] p-6">
            <div className="flex items-center gap-2 font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>The Better Version — Preview</span>
            </div>
            <p className="font-display mt-2 text-2xl font-black text-[#0D0F12]">
              {result.improvedHeadline}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#23272E]">
              {result.improvedCopy}
            </p>
            <p className="mt-3 font-mono-tabular text-xs font-bold text-[#B3122A]">
              Suggested CTA: {result.improvedCta}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E3E5E8] pt-6">
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onFixMyAd}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7192F] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors duration-100 hover:bg-[#B3122A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {isFixOpen ? 'Viewing Fix My Ad' : 'Fix My Ad'}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onShareRoast}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#3A1B4A] px-6 py-3 text-sm font-bold text-white transition-colors duration-100 hover:bg-[#4E2563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share Your Roast
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onTryAnotherAd}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D9DCE1] bg-white px-5 py-3 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try Another Ad
            </motion.button>
          </div>

          {/* Honest Disclaimer */}
          <p className="mt-5 text-xs leading-relaxed text-[#696F79]">
            {result.disclaimer}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
