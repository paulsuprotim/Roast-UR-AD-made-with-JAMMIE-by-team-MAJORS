import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { SAMPLE_AD_PRESETS } from '../data/sampleAds';

interface HeroSectionProps {
  onRoastMyAdClick: () => void;
  onLoadSampleAd: (presetId: string) => void;
  referralCode: string | null;
}

export function HeroSection({
  onRoastMyAdClick,
  onLoadSampleAd,
  referralCode,
}: HeroSectionProps) {
  const featuredSample = SAMPLE_AD_PRESETS[0];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#FBF6EE]/10 bg-[#120E0E] pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Primary Copy & CTA */}
          <div className="flex flex-col justify-center lg:col-span-7">
            {referralCode && (
              <p className="mb-4 text-sm font-medium text-[#FF6B2C]">
                Invited via referral · Put your ad in the hot seat and compare scores
              </p>
            )}

            <p className="mb-3 text-sm font-semibold tracking-wide text-[#FF6B2C]">
              🔥 Roast UR AD · Your ad is entering the hot seat.
            </p>

            <h1 className="font-display text-balance text-4xl font-extrabold tracking-tight text-[#FBF6EE] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.03]">
              IS UR AD ACTUALLY GOOD?
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D6C9BE] sm:text-lg">
              Upload your ad. Let AI roast it. Discover how to make it better.
            </p>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9C8E85]">
              Your Ad. Our AI. No Mercy. Useful Feedback. Get an honest creative score, a playful roast, and a ready-to-use rewrite in about 60 seconds — no signup required.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRoastMyAdClick}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B2C] px-7 py-3.5 text-base font-bold text-[#FBF6EE] shadow-lg shadow-[#E63946]/25 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
              >
                <Flame className="h-5 w-5" aria-hidden="true" />
                ROAST UR AD
              </button>

              <button
                type="button"
                onClick={() => onLoadSampleAd(featuredSample.id)}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-2xl border border-[#FBF6EE]/20 bg-[#1E1717] px-5 py-3.5 text-sm font-semibold text-[#FBF6EE] transition-colors duration-150 hover:border-[#FF6B2C]/60 hover:bg-[#271F1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
              >
                Try Sample Coffee Ad
              </button>
            </div>

            <p className="mt-6 text-xs text-[#9C8E85]">
              No account needed · JPG, PNG, WEBP or copy · Built by Team MAJORS for The Next Bet Hackathon 2026 · Made with Jammie
            </p>
          </div>

          {/* Right Column: Advertisement Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#FBF6EE] p-5 text-[#161212] shadow-2xl sm:p-6">
              <div>
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#73655E]">
                  <span>Sample Roast Preview</span>
                  <span className="font-mono-tabular font-bold text-[#E63946]">
                    6.5 / 10
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-[#E8DFD1]">
                  <img
                    src={featuredSample.imageUrl}
                    alt="Sample artisanal iced espresso tonic advertisement creative"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#73655E]">
                    Sample Verdict
                  </p>
                  <p className="mt-1 font-display text-lg font-bold leading-snug text-[#161212]">
                    “Good potential, but your message needs more punch.”
                  </p>
                </div>

                <div className="mt-4 rounded-2xl bg-[#161212] p-4 text-[#FBF6EE]">
                  <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
                    THE ROAST
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#FBF6EE]">
                    “Your coffee looks amazing, but your advertisement is making people work harder than the coffee machine.”
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#161212]/10 pt-3 text-xs text-[#73655E]">
                <span>Includes Hook, Clarity & CTA fix</span>
                <button
                  type="button"
                  onClick={() => onLoadSampleAd(featuredSample.id)}
                  className="font-semibold text-[#E63946] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                >
                  Load into studio →
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
