import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { SAMPLE_AD_PRESETS } from '../data/sampleAds';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';
import { Tilt3DCard } from './Tilt3DCard';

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
      className="studio-stage-bg relative overflow-hidden border-b border-[#E3E5E8] pt-8 pb-14 sm:pt-12 sm:pb-18"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Masthead Title Lockup matching design.jammie.ai Light Mode */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.enter, ease: JAMMIE_CURVES.enter }}
          className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"
        >
          <div>
            {referralCode && (
              <p className="mb-2 font-mono-tabular text-xs font-semibold text-[#9A5200]">
                Invited via referral · Put your ad in the hot seat and compare scores
              </p>
            )}
            <p className="font-mono-tabular text-xs font-semibold tracking-wide text-[#B3122A]">
              🔥 Your ad is entering the hot seat.
            </p>
            <h1 className="font-display mt-1 text-balance text-5xl font-black uppercase tracking-tight text-[#D7192F] sm:text-6xl lg:text-[5rem] lg:leading-[0.9]">
              IS UR AD ACTUALLY GOOD?
            </h1>
          </div>
          <p className="max-w-xs text-sm leading-snug text-[#474C55] sm:text-right">
            Your Ad. Our AI. No Mercy. Useful Feedback. Ready in ~60 seconds.
          </p>
        </motion.div>

        {/* Strawberry Editorial Hero Stage Card with 3D Interactive Floating Preview */}
        <motion.div
          initial={{ opacity: 0, y: 24, rotateX: 4 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
          className="perspective-stage relative"
        >
          {/* Soft 3D Floor Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-10 -bottom-4 left-10 h-8 rounded-full bg-[#0D0F12]/12 blur-xl"
          />

          <div className="lift-stage relative rounded-[28px] bg-[#D7192F] p-6 text-white sm:p-8 lg:p-10">
            <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: High-impact Editorial Proposition & CTAs */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="font-mono-tabular text-xs font-medium tracking-wide text-white/85">
                    roast ur ad · no signup required
                  </p>

                  <h2 className="font-display mt-3 text-balance text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-[4.15rem] lg:leading-[0.93]">
                    Upload your ad. Let AI roast it. Make it convert.
                  </h2>

                  <p className="mt-4 max-w-lg text-base leading-relaxed text-white/95 sm:text-lg">
                    Drop an ad image, paste your copy, or test both together. Get an honest creative score, a sharp roast, and a ready-to-use rewrite.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.14, ease: JAMMIE_CURVES.spring }}
                      onClick={onRoastMyAdClick}
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-7 py-3 text-sm font-bold text-[#0D0F12] shadow-md transition-colors hover:bg-[#FFF4E2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Flame className="h-4 w-4 text-[#D7192F]" aria-hidden="true" />
                      ROAST UR AD
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => onLoadSampleAd(featuredSample.id)}
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-white/45 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-white hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Try Sample Coffee Ad
                    </motion.button>
                  </div>
                </div>

                <p className="mt-8 border-t border-white/25 pt-4 font-mono-tabular text-xs text-white/85">
                  JPG, PNG, WEBP or copy · Built by Team MAJORS for The Next Bet Hackathon 2026 · Made with Jammie
                </p>
              </div>

              {/* Right Column: Interactive 3D Floating Cream & Blackcurrant Preview Stack */}
              <div className="relative flex flex-col lg:col-span-5">
                {/* 3D Stacked Back Card Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 -rotate-2 translate-x-2 translate-y-2 rounded-2xl bg-[#FFB3C4]/40"
                />

                <Tilt3DCard
                  ambientFloat
                  maxTilt={8}
                  glareColor="rgba(255, 255, 255, 0.5)"
                  className="rounded-2xl"
                >
                  <div className="shadow-flash preserve-3d flex h-full flex-col justify-between rounded-2xl bg-[#FFF4E2] p-5 text-[#0D0F12]">
                    <div className="preserve-3d">
                      <div className="depth-z-sm mb-3 flex items-center justify-between font-mono-tabular text-xs font-semibold text-[#474C55]">
                        <span>Sample Roast Preview</span>
                        <span className="font-bold text-[#B3122A]">6.5 / 10</span>
                      </div>

                      <div className="depth-z-md overflow-hidden rounded-xl bg-[#E7DFD0] shadow-sm">
                        <img
                          src={featuredSample.imageUrl}
                          alt="Sample artisanal iced espresso tonic advertisement creative"
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>

                      <div className="depth-z-sm mt-4">
                        <p className="font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#696F79]">
                          Sample Verdict
                        </p>
                        <p className="font-display mt-0.5 text-2xl font-extrabold leading-tight text-[#0D0F12]">
                          “Good potential, but your message needs more punch.”
                        </p>
                      </div>

                      {/* Blackcurrant (#3A1B4A) Roast Block — rich plum, never black */}
                      <div className="depth-z-lg mt-3.5 rounded-xl bg-[#3A1B4A] p-4 text-[#FFF4E2] shadow-md">
                        <p className="font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#F28C1B]">
                          The Roast
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[#FFF4E2]">
                          “Your coffee looks amazing, but your advertisement is making people work harder than the coffee machine.”
                        </p>
                      </div>
                    </div>

                    <div className="depth-z-sm mt-4 flex items-center justify-between border-t border-[#0D0F12]/10 pt-3 text-xs text-[#474C55]">
                      <span>Includes Hook, Clarity & CTA fix</span>
                      <button
                        type="button"
                        onClick={() => onLoadSampleAd(featuredSample.id)}
                        className="font-bold text-[#B3122A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                      >
                        Load into studio →
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
