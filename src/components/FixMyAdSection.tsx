import { Check, Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { RoastResult } from '../types/roast';

interface FixMyAdSectionProps {
  result: RoastResult;
}

type CopyFieldKey =
  | 'headline'
  | 'copy'
  | 'cta'
  | 'direction'
  | 'all';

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
      className="border-b border-[#FBF6EE]/10 bg-[#181313] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] shadow-2xl sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#161212]/10 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#E63946]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                FIX MY AD
              </p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-[#161212] sm:text-3xl">
                Here’s the sharper version of your ad
              </h2>
            </div>

            <button
              type="button"
              onClick={() => copyText('all', fullBundle)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#161212] px-4 py-2.5 text-xs font-bold text-[#FBF6EE] transition-colors hover:bg-[#2C2424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
            >
              {copiedKey === 'all' ? (
                <>
                  <Check className="h-4 w-4 text-[#FF6B2C]" aria-hidden="true" />
                  Copied Full Version
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Full Improved Ad
                </>
              )}
            </button>
          </div>

          {/* Improved Outputs Grid */}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {fields.map((field) => {
              const isCopied = copiedKey === field.key;
              return (
                <div
                  key={field.key}
                  className="flex flex-col justify-between rounded-2xl border border-[#161212]/10 bg-[#F4ECE0] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wide text-[#73655E]">
                        {field.label}
                      </span>
                      <button
                        type="button"
                        aria-label={`Copy ${field.label}`}
                        onClick={() => copyText(field.key, field.value)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#161212]/15 bg-[#FBF6EE] px-3 py-1.5 text-xs font-semibold text-[#161212] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>

                    <p
                      className={`mt-3 leading-relaxed text-[#161212] ${
                        field.large
                          ? 'font-display text-lg font-bold'
                          : 'text-sm'
                      }`}
                    >
                      {field.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Short Explanation of What Changed */}
          <div className="mt-6 rounded-2xl bg-[#161212] p-6 text-[#FBF6EE]">
            <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
              WHAT CHANGED & WHY
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#FBF6EE]">
              {result.whatChangedSummary}
            </p>
            <p className="mt-3 text-xs text-[#9C8E85]">
              Ready for your team to review and edit. Roast UR AD never publishes ads automatically to any platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
