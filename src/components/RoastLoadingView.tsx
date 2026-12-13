import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

const LOADING_MESSAGES = [
  'Putting your ad under the spotlight...',
  'Checking that headline...',
  'Looking for the missing magic...',
  'Preparing your roast...',
];

export function RoastLoadingView() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2100);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="border-b border-[#FBF6EE]/10 bg-[#120E0E] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="rounded-3xl bg-[#FBF6EE] p-8 text-[#161212] shadow-2xl sm:p-12">
          <motion.div
            animate={{ scale: [1, 1.08, 1], rotate: [0, -4, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E63946] to-[#FF6B2C] text-[#FBF6EE] shadow-lg shadow-[#E63946]/25"
          >
            <Flame className="h-8 w-8" aria-hidden="true" />
          </motion.div>

          <p className="text-xs font-bold tracking-wide text-[#E63946]">
            ROAST IN PROGRESS
          </p>

          <h2 className="font-display mt-2 text-2xl font-extrabold text-[#161212] sm:text-3xl">
            {LOADING_MESSAGES[messageIndex]}
          </h2>

          <p className="mt-3 text-sm text-[#5C5049]">
            Scoring your hook, message clarity, audience fit, and call-to-action. Usually takes under 60 seconds.
          </p>

          {/* Animated progress bar */}
          <div className="mt-8 h-2.5 w-full overflow-hidden rounded-full bg-[#E8DFD1]">
            <motion.div
              initial={{ x: '-65%' }}
              animate={{ x: '115%' }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#E63946] to-[#FF6B2C]"
            />
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#73655E]">
            <span>Step {messageIndex + 1} of {LOADING_MESSAGES.length}</span>
            <span aria-hidden="true">·</span>
            <span>No personal data required</span>
          </div>
        </div>
      </div>
    </section>
  );
}
