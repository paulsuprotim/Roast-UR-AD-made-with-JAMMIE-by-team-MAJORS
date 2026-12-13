import { AD_ROAST_RUBRIC } from '../lib/rubric';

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
      className="border-b border-[#FBF6EE]/10 bg-[#181313] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: 3 Editorial Steps */}
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
              HOW IT WORKS
            </p>
            <h2 className="font-display mt-2 text-balance text-2xl font-extrabold tracking-tight text-[#FBF6EE] sm:text-3xl">
              From rough draft to sharper creative in ~60 seconds.
            </h2>

            <div className="mt-8 divide-y divide-[#FBF6EE]/10 border-t border-b border-[#FBF6EE]/10">
              {steps.map((step) => (
                <div key={step.num} className="grid gap-2 py-5 sm:grid-cols-12 sm:gap-4">
                  <span className="font-mono-tabular text-sm font-bold text-[#FF6B2C] sm:col-span-2">
                    {step.num}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-lg font-bold text-[#FBF6EE]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#D6C9BE]">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Transparent Creative Rubric Card */}
          <div className="lg:col-span-5">
            <div className="h-full rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] sm:p-7">
              <p className="text-xs font-bold tracking-wide text-[#E63946]">
                TRANSPARENT EVALUATION RUBRIC
              </p>
              <h3 className="font-display mt-2 text-xl font-extrabold text-[#161212]">
                How your Creative Score is weighted
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C5049]">
                For text-only ads, Visual Presentation is marked as not assessed and the score is calculated strictly from the 4 text categories.
              </p>

              <div className="mt-6 space-y-3.5">
                {AD_ROAST_RUBRIC.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-[#161212]/10 pb-3 last:border-b-0 last:pb-0"
                  >
                    <span className="text-sm font-semibold text-[#161212]">
                      {item.name}
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-[#E63946]">
                      {item.weight}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-6 rounded-2xl bg-[#EFE6D8] p-3.5 text-xs leading-relaxed text-[#5C5049]">
                Creative scores evaluate communication quality and persuasion structure — never fabricated clicks, ROAS, or guaranteed ad performance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
