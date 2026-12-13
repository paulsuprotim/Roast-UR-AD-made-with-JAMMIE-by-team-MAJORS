import { Flame } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';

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
      className="studio-stage-bg border-b border-[#E3E5E8] py-16 sm:py-24"
    >
      <div className="perspective-stage mx-auto max-w-2xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
          className="lift-stage relative rounded-[24px] border border-[#E3E5E8] bg-[#FFF4E2] p-8 text-[#0D0F12] sm:p-12"
        >
          {/* 3D Stacked Flavor Cards Animation */}
          <div className="perspective-stage relative mx-auto mb-7 h-20 w-24">
            <motion.div
              aria-hidden="true"
              animate={{ rotateZ: [-10, -6, -10], x: [-12, -16, -12], y: [4, 0, 4] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-2xl bg-[#FFB3C4] shadow-sm"
            />
            <motion.div
              aria-hidden="true"
              animate={{ rotateZ: [10, 6, 10], x: [12, 16, 12], y: [4, 0, 4] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-2xl bg-[#F28C1B] shadow-sm"
            />
            <motion.div
              animate={{
                y: [0, -6, 0],
                rotateY: [-10, 10, -10],
              }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative flex h-full w-full items-center justify-center rounded-2xl bg-[#D7192F] text-white shadow-lg"
            >
              <Flame className="h-9 w-9" aria-hidden="true" />
            </motion.div>
          </div>

          <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
            Roast in progress
          </p>

          <div className="mt-2 min-h-[3.25rem] sm:min-h-[3.75rem]">
            <AnimatePresence mode="wait">
              <motion.h2
                key={messageIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: JAMMIE_CURVES.pop }}
                className="font-display text-4xl font-black uppercase tracking-tight text-[#0D0F12] sm:text-5xl"
              >
                {LOADING_MESSAGES[messageIndex]}
              </motion.h2>
            </AnimatePresence>
          </div>

          <p className="mt-3 text-sm text-[#474C55]">
            Scoring your hook, message clarity, audience fit, and call-to-action. Usually takes under 60 seconds.
          </p>

          <div className="mt-8 h-2.5 w-full overflow-hidden rounded-full bg-[#E7DFD0]">
            <motion.div
              initial={{ x: '-65%' }}
              animate={{ x: '115%' }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#D7192F] via-[#F28C1B] to-[#3A1B4A]"
            />
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 font-mono-tabular text-xs text-[#696F79]">
            <span>
              Step {messageIndex + 1} of {LOADING_MESSAGES.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>No personal data required</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
