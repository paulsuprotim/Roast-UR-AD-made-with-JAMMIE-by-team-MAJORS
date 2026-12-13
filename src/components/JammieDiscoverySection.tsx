import { ArrowUpRight, Lock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { AppPublicConfig } from '../types/roast';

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
      className="border-b border-[#FBF6EE]/10 bg-[#181313] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#FBF6EE]/10 bg-[#120E0E] p-6 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left: Narrative & CTAs */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
                YOUR AD GOT ROASTED. WHAT’S NEXT?
              </p>

              <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#FBF6EE] sm:text-4xl">
                WANT MORE THAN A ROAST?
              </h2>

              <p className="mt-4 text-base font-medium leading-relaxed text-[#FBF6EE] sm:text-lg">
                Meet Jammie — fresh marketing ideas for growing brands, made for your brand.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#D6C9BE]">
                Jammie reads a brand’s website, store, ads, customer reviews, and competitors, then prepares drafted marketing ideas for your brand team to review and approve. It never auto-publishes campaigns without your team’s say-so.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href={config.jammieWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onExploreClick}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#FBF6EE] px-6 py-3 text-sm font-extrabold text-[#161212] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
                >
                  <span>EXPLORE JAMMIE</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                {hasWaitlistUrl && config.jammieWaitlistUrl ? (
                  <a
                    href={config.jammieWaitlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onWaitlistClick}
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B2C] px-6 py-3 text-sm font-extrabold text-[#FBF6EE] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
                  >
                    <span>JOIN THE WAITLIST</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title="Official waitlist link will appear here once JAMMIE_WAITLIST_URL is configured."
                    className="inline-flex min-h-[48px] shrink-0 cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[#FBF6EE]/15 bg-[#1C1616] px-6 py-3 text-sm font-bold text-[#9C8E85]"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>WAITLIST LINK UNAVAILABLE</span>
                  </button>
                )}
              </div>

              {!hasWaitlistUrl && (
                <p className="mt-2.5 text-xs text-[#9C8E85]">
                  Waitlist button stays inactive until the official{' '}
                  <code className="font-mono-tabular text-[#D6C9BE]">
                    JAMMIE_WAITLIST_URL
                  </code>{' '}
                  environment variable is configured.
                </p>
              )}

              <p className="mt-6 text-xs leading-relaxed text-[#9C8E85]">
                Disclosure: Jammie is a separate product. Roast UR AD is an independent hackathon project built by Team MAJORS for The Next Bet Hackathon 2026, Made with Jammie.
              </p>
            </div>

            {/* Right: 8 Capability Areas */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] sm:p-7">
                <p className="text-xs font-bold tracking-wide text-[#E63946]">
                  WHAT JAMMIE DRAFTS FOR YOUR TEAM
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {JAMMIE_AREAS.map((area, index) => (
                    <li
                      key={area}
                      className="flex items-center justify-between border-b border-[#161212]/10 pb-2.5 text-sm font-semibold text-[#161212] last:border-b-0 last:pb-0"
                    >
                      <span>{area}</span>
                      <span className="font-mono-tabular text-xs font-bold text-[#73655E]">
                        0{index + 1}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
