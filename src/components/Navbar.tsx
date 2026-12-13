import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { JAMMIE_CURVES } from '../lib/motion';

interface NavbarProps {
  onTryItNow: () => void;
  onNavigateHome: () => void;
  hasActiveResult: boolean;
}

export function Navbar({
  onTryItNow,
  onNavigateHome,
  hasActiveResult,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (targetId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E5E8] bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display shrink-0 whitespace-nowrap text-2xl font-black uppercase tracking-tight text-[#D7192F] transition-colors duration-150 hover:text-[#9E0F1F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7192F]"
        >
          Roast UR AD
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#474C55] md:flex"
        >
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('how-it-works');
            }}
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0D0F12] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7192F]"
          >
            How It Works
          </a>
          <a
            href="#about-jammie"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about-jammie');
            }}
            className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#0D0F12] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7192F]"
          >
            About Jammie
          </a>
          {hasActiveResult && (
            <a
              href="#roast-report"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('roast-report');
              }}
              className="shrink-0 whitespace-nowrap font-semibold text-[#B3122A] transition-colors duration-150 hover:text-[#0D0F12] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7192F]"
            >
              Roast Report
            </a>
          )}
        </nav>

        {/* Zone 3: Single primary action + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.1 }}
            onClick={() => {
              setMobileMenuOpen(false);
              onTryItNow();
            }}
            className="shrink-0 whitespace-nowrap rounded-full bg-[#D7192F] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-100 hover:bg-[#B3122A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
          >
            Try It Now
          </motion.button>

          <button
            type="button"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3E5E8] bg-[#F3F4F6] text-[#0D0F12] transition-colors hover:bg-[#E8EAED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: JAMMIE_CURVES.enter }}
            aria-label="Mobile navigation"
            className="border-t border-[#E3E5E8] bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1.5 text-sm font-medium text-[#474C55]">
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('how-it-works');
                }}
                className="rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F3F4F6] hover:text-[#0D0F12]"
              >
                How It Works
              </a>
              <a
                href="#about-jammie"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('about-jammie');
                }}
                className="rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F3F4F6] hover:text-[#0D0F12]"
              >
                About Jammie
              </a>
              {hasActiveResult && (
                <a
                  href="#roast-report"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('roast-report');
                  }}
                  className="rounded-xl px-3 py-2.5 font-semibold text-[#B3122A] transition-colors hover:bg-[#F3F4F6]"
                >
                  Roast Report
                </a>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
