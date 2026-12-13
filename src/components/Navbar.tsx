import { Menu, X } from 'lucide-react';
import { useState } from 'react';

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
    <header className="sticky top-0 z-40 border-b border-[#FBF6EE]/10 bg-[#120E0E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-[#FBF6EE] transition-colors hover:text-[#FF6B2C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2C]"
        >
          Roast UR AD
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#D6C9BE] md:flex"
        >
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('how-it-works');
            }}
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#FBF6EE] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2C]"
          >
            How It Works
          </a>
          <a
            href="#about-jammie"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about-jammie');
            }}
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#FBF6EE] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2C]"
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
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#FBF6EE] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2C]"
            >
              Roast Report
            </a>
          )}
        </nav>

        {/* Zone 3: Single primary action + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onTryItNow();
            }}
            className="shrink-0 whitespace-nowrap rounded-xl bg-[#E63946] px-4 py-2 text-sm font-semibold text-[#FBF6EE] transition-colors duration-150 hover:bg-[#FF4D5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
          >
            Try It Now
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FBF6EE]/15 text-[#FBF6EE] transition-colors hover:bg-[#FBF6EE]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#FBF6EE]/10 bg-[#181313] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-2 text-sm font-medium text-[#D6C9BE]">
            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('how-it-works');
              }}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-[#FBF6EE]/5 hover:text-[#FBF6EE]"
            >
              How It Works
            </a>
            <a
              href="#about-jammie"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('about-jammie');
              }}
              className="rounded-lg px-3 py-2.5 transition-colors hover:bg-[#FBF6EE]/5 hover:text-[#FBF6EE]"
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
                className="rounded-lg px-3 py-2.5 transition-colors hover:bg-[#FBF6EE]/5 hover:text-[#FBF6EE]"
              >
                Roast Report
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
