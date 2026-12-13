import { ArrowUpRight, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';
import type { AppPublicConfig } from '../types/roast';
import { Tilt3DCard } from './Tilt3DCard';

interface JammieDiscoverySectionProps {
  config: AppPublicConfig;
  onViewed: () => void;
  onExploreClick: () => void;
  onWaitlistClick: () => void;
}

const JAMMIE_AREAS = [
  'Advertisement ideas',
  'Social media content',
  'Storefront and product pages',
  'Customer insights',
  'Emails',
  'Creator briefs',
  'AI visibility',
  'Human creative support',
];

export function JammieDiscoverySection({
  config,
  onViewed,
  onExploreClick,
  onWaitlistClick,
}: JammieDiscoverySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewedOnceRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !viewedOnceRef.current) {
            viewedOnceRef.current = true;
            onViewed();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onViewed]);

  const hasWaitlistUrl = Boolean(config.jammieWaitlistUrl);

  return (
    <section
      ref={sectionRef}
      id="about-jammie"
      className="border-b border-[#E3E5E8] bg-[#FFFFFF] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: JAMMIE_DURATIONS.enter, ease: JAMMIE_CURVES.enter }}
          className="lift-stage rounded-[28px] bg-[#3A1B4A] p-6 text-[#FFF4E2] sm:p-10 lg:p-12"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left: Narrative & CTAs */}
            <div className="lg:col-span-7">
              <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#F28C1B]">
                YOUR AD GOT ROASTED. WHAT’S NEXT?
              </p>

              <h2 className="font-display mt-2 text-balance text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
                WANT MORE THAN A ROAST?
              </h2>

              <p className="mt-4 text-base font-medium leading-relaxed text-[#FFF4E2] sm:text-lg">
                Meet Jammie — fresh marketing ideas for growing brands, made for your brand.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#FFB3C4]/90">
                Jammie reads a brand’s website, store, ads, customer reviews, and competitors, then prepares drafted marketing ideas for your brand team to review and approve. It never auto-publishes campaigns without your team’s say-so.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <motion.a
                  href={config.jammieWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onExploreClick}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0D0F12] transition-colors hover:bg-[#FFF4E2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>EXPLORE JAMMIE</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </motion.a>

                {hasWaitlistUrl && config.jammieWaitlistUrl ? (
                  <motion.a
                    href={config.jammieWaitlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onWaitlistClick}
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7192F] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B3122A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>JOIN THE WAITLIST</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </motion.a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title="Official waitlist link will appear here once JAMMIE_WAITLIST_URL is configured."
                    className="inline-flex min-h-[48px] shrink-0 cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white/70"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>WAITLIST LINK UNAVAILABLE</span>
                  </button>
                )}
              </div>

              {!hasWaitlistUrl && (
                <p className="mt-2.5 text-xs text-[#FFB3C4]/80">
                  Waitlist button stays inactive until the official{' '}
                  <code className="font-mono-tabular text-[#FFF4E2]">
                    JAMMIE_WAITLIST_URL
                  </code>{' '}
                  environment variable is configured.
                </p>
              )}

              <p className="mt-6 text-xs leading-relaxed text-[#FFB3C4]/80">
                Disclosure: Jammie is a separate product. Roast UR AD is an independent hackathon project built by Team MAJORS for The Next Bet Hackathon 2026, Made with Jammie.
              </p>
            </div>

            {/* Right: 3D Interactive 8 Capability Areas Card */}
            <div className="lg:col-span-5">
              <Tilt3DCard maxTilt={6} className="rounded-[24px]">
                <div className="shadow-flash preserve-3d rounded-[24px] border border-[#E3E5E8] bg-[#FFF4E2] p-6 text-[#0D0F12] sm:p-7">
                  <p className="depth-z-sm font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                    WHAT JAMMIE DRAFTS FOR YOUR TEAM
                  </p>
                  <ul className="depth-z-md mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    {JAMMIE_AREAS.map((area, index) => (
                      <li
                        key={area}
                        className="flex items-center justify-between border-b border-[#0D0F12]/10 pb-2.5 text-sm font-semibold text-[#0D0F12] last:border-b-0 last:pb-0"
                      >
                        <span>{area}</span>
                        <span className="font-mono-tabular text-xs font-bold text-[#696F79]">
                          0{index + 1}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
