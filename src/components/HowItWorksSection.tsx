import { motion } from 'motion/react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS, JAMMIE_STAGGER } from '../lib/motion';
import { AD_ROAST_RUBRIC } from '../lib/rubric';
import { Tilt3DCard } from './Tilt3DCard';

export function HowItWorksSection() {
  const steps = [
    {
      num: '01.',
      title: 'Drop your ad image or copy',
      detail:
        'Upload a JPG, PNG, or WEBP creative, paste your ad copy, or submit both together. No account or signup required.',
    },
    {
      num: '02.',
      title: 'Get roasted on a clear rubric',
      detail:
        'Our AI creative director scores your hook, clarity, audience relevance, visual presentation, and call-to-action with honest wit.',
    },
    {
      num: '03.',
      title: 'Fix your ad & share the card',
      detail:
        'Copy a rewritten headline, sharper body copy, and stronger CTA — then download a ready-to-share Roast Card for LinkedIn or Instagram.',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="border-b border-[#E3E5E8] bg-[#F3F4F6] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: 3 Editorial Steps */}
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
              HOW IT WORKS
            </p>
            <h2 className="font-display mt-2 text-balance text-4xl font-black uppercase tracking-tight text-[#0D0F12] sm:text-5xl">
              From rough draft to sharper creative in ~60 seconds.
            </h2>

            <div className="mt-8 divide-y divide-[#D9DCE1] border-t border-b border-[#D9DCE1]">
              {steps.map((step, index) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    delay: index * JAMMIE_STAGGER.findings,
                    duration: JAMMIE_DURATIONS.enter,
                    ease: JAMMIE_CURVES.enter,
                  }}
                  className="grid gap-2 py-5 sm:grid-cols-12 sm:gap-4"
                >
                  <span className="font-mono-tabular text-sm font-bold text-[#D7192F] sm:col-span-2">
                    {step.num}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-2xl font-extrabold text-[#0D0F12]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#474C55]">
                      {step.detail}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: 3D Interactive Transparent Creative Rubric Card */}
          <div className="lg:col-span-5">
            <Tilt3DCard maxTilt={6} className="rounded-[24px]">
              <div className="shadow-flash preserve-3d h-full rounded-[24px] border border-[#E3E5E8] bg-[#FFF4E2] p-6 text-[#0D0F12] sm:p-7">
                <p className="depth-z-sm font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                  TRANSPARENT EVALUATION RUBRIC
                </p>
                <h3 className="depth-z-sm font-display mt-2 text-3xl font-black uppercase tracking-tight text-[#0D0F12]">
                  How your Creative Score is weighted
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#474C55]">
                  For text-only ads, Visual Presentation is marked as not assessed and the score is calculated strictly from the 4 text categories.
                </p>

                <div className="depth-z-md mt-6 space-y-3.5">
                  {AD_ROAST_RUBRIC.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border-b border-[#0D0F12]/10 pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="text-sm font-semibold text-[#0D0F12]">
                        {item.name}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#B3122A]">
                        {item.weight}%
                      </span>
                    </div>
                  ))}
                </div>

                <p className="depth-z-md mt-6 rounded-2xl bg-[#3A1B4A] p-4 text-xs leading-relaxed text-[#FFF4E2] shadow-sm">
                  Creative scores evaluate communication quality and persuasion structure — never fabricated clicks, ROAS, or guaranteed ad performance.
                </p>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
