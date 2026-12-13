import { Check, Copy, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS, JAMMIE_STAGGER } from '../lib/motion';
import type { RoastResult } from '../types/roast';

interface FixMyAdSectionProps {
  result: RoastResult;
}

type CopyFieldKey = 'headline' | 'copy' | 'cta' | 'direction' | 'all';

export function FixMyAdSection({ result }: FixMyAdSectionProps) {
  const [copiedKey, setCopiedKey] = useState<CopyFieldKey | null>(null);

  const copyText = async (key: CopyFieldKey, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const fullBundle = [
    `Headline: ${result.improvedHeadline}`,
    '',
    `Copy:\n${result.improvedCopy}`,
    '',
    `CTA: ${result.improvedCta}`,
    '',
    `Creative Direction:\n${result.creativeDirection}`,
  ].join('\n');

  const fields: Array<{
    key: Exclude<CopyFieldKey, 'all'>;
    label: string;
    value: string;
    large?: boolean;
  }> = [
    {
      key: 'headline',
      label: 'New Headline',
      value: result.improvedHeadline,
      large: true,
    },
    {
      key: 'copy',
      label: 'Improved Advertising Copy',
      value: result.improvedCopy,
    },
    {
      key: 'cta',
      label: 'Stronger Call-to-Action',
      value: result.improvedCta,
      large: true,
    },
    {
      key: 'direction',
      label: 'Suggested Creative Direction',
      value: result.creativeDirection,
    },
  ];

  return (
    <section
      id="fix-my-ad"
      className="border-b border-[#E3E5E8] bg-[#FFFFFF] py-12 sm:py-16"
    >
      <div className="perspective-stage mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20, rotateX: 5 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
          className="lift-2 rounded-[24px] border border-[#E3E5E8] bg-[#FFFFFF] p-6 text-[#0D0F12] sm:p-10"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#E3E5E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-1.5 font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Fix My Ad
              </p>
              <h2 className="font-display mt-2 text-3xl font-black uppercase tracking-tight text-[#0D0F12] sm:text-4xl">
                Here’s the sharper version of your ad
              </h2>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => copyText('all', fullBundle)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#3A1B4A] px-5 py-2.5 text-xs font-bold text-white transition-colors duration-100 hover:bg-[#4E2563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
            >
              {copiedKey === 'all' ? (
                <>
                  <Check className="h-4 w-4 text-[#5BD98A]" aria-hidden="true" />
                  Copied Full Version
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Full Improved Ad
                </>
              )}
            </motion.button>
          </div>

          {/* Improved Outputs Grid */}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {fields.map((field, index) => {
              const isCopied = copiedKey === field.key;
              return (
                <motion.div
                  key={field.key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.06 + index * JAMMIE_STAGGER.cards,
                    duration: JAMMIE_DURATIONS.enter,
                    ease: JAMMIE_CURVES.enter,
                  }}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-5 transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#474C55]">
                        {field.label}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        aria-label={`Copy ${field.label}`}
                        onClick={() => copyText(field.key, field.value)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D9DCE1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0D0F12] transition-colors hover:bg-[#FFF4E2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                      >
                        {isCopied ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-[#1A6B33]"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </motion.button>
                    </div>

                    <p
                      className={`mt-3 leading-relaxed text-[#0D0F12] ${
                        field.large
                          ? 'font-display text-2xl font-extrabold leading-tight'
                          : 'text-sm'
                      }`}
                    >
                      {field.value}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Short Explanation of What Changed (Blackcurrant card, zero black) */}
          <div className="mt-6 rounded-2xl bg-[#3A1B4A] p-6 text-[#FFF4E2] shadow-sm">
            <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#F28C1B]">
              What Changed & Why
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#FFF4E2]">
              {result.whatChangedSummary}
            </p>
            <p className="mt-3 text-xs text-[#FFB3C4]">
              Ready for your team to review and edit. Roast UR AD never publishes ads automatically to any platform.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
