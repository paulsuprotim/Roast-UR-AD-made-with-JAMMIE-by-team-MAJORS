import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdUploadWorkspace } from './components/AdUploadWorkspace';
import { AnalyticsDrawer } from './components/AnalyticsDrawer';
import { FixMyAdSection } from './components/FixMyAdSection';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { JammieDiscoverySection } from './components/JammieDiscoverySection';
import { Navbar } from './components/Navbar';
import { RoastLoadingView } from './components/RoastLoadingView';
import { RoastResultsView } from './components/RoastResultsView';
import { ShareCardStudio } from './components/ShareCardStudio';
import { SAMPLE_AD_PRESETS } from './data/sampleAds';
import {
  analyticsService,
  loadReferralStorageState,
  saveReferralStorageState,
  type AnalyticsSummary,
} from './lib/analytics';
import {
  buildReferralUrl,
  extractReferralCodeFromSearch,
  generateReferralId,
  recordUniqueReferralCompletion,
  recordUniqueReferralVisit,
} from './lib/referral';
import type {
  AdSubmissionInput,
  AppPublicConfig,
  RoastResult,
} from './types/roast';

const INITIAL_SUBMISSION: AdSubmissionInput = {
  mode: 'both',
  copy: '',
  brandName: '',
  targetAudience: '',
  goal: '',
  imageDataUrl: null,
  imageMimeType: null,
  imageFileName: null,
  imageSizeBytes: null,
};

const DEFAULT_CONFIG: AppPublicConfig = {
  jammieWaitlistUrl: null,
  jammieWebsiteUrl: 'https://jammie.ai/',
  analyticsMode: 'local-demo',
  aiConfigured: true,
};

async function urlToDataUrl(
  imageUrl: string
): Promise<{ dataUrl: string; mimeType: string; sizeBytes: number }> {
  const res = await fetch(imageUrl);
  const blob = await res.blob();
  const mimeType = blob.type || 'image/jpeg';
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read sample image'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read sample image'));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType, sizeBytes: blob.size };
}

export default function App() {
  const [config, setConfig] = useState<AppPublicConfig>(DEFAULT_CONFIG);
  const [submission, setSubmission] =
    useState<AdSubmissionInput>(INITIAL_SUBMISSION);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [roastResult, setRoastResult] = useState<RoastResult | null>(null);
  const [showFixSection, setShowFixSection] = useState(false);
  const [showShareSection, setShowShareSection] = useState(false);
  const [incomingReferralCode, setIncomingReferralCode] = useState<
    string | null
  >(null);
  const [myReferralId] = useState<string>(() => generateReferralId());
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [analyticsSummary, setAnalyticsSummary] = useState<AnalyticsSummary>(() =>
    analyticsService.getSummary()
  );

  const refreshMetrics = useCallback(() => {
    setAnalyticsSummary(analyticsService.getSummary());
  }, []);

  useEffect(() => {
    analyticsService.track('page_view');

    const refCode = extractReferralCodeFromSearch(window.location.search);
    if (refCode) {
      setIncomingReferralCode(refCode);
      const currentState = loadReferralStorageState();
      const { nextState, isNewVisit } = recordUniqueReferralVisit(
        currentState,
        refCode
      );
      if (isNewVisit) {
        saveReferralStorageState(nextState);
        analyticsService.track('referral_visit', { refCode });
      }
    }

    refreshMetrics();

    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AppPublicConfig | null) => {
        if (data) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Keep safe defaults
      });
  }, [refreshMetrics]);

  const scrollToElement = (id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleLoadSampleAd = async (presetId: string) => {
    const preset = SAMPLE_AD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setServerError(null);
    analyticsService.track('upload_started', { source: presetId });
    try {
      const { dataUrl, mimeType, sizeBytes } = await urlToDataUrl(
        preset.imageUrl
      );
      setSubmission({
        mode: 'both',
        copy: preset.copy,
        brandName: preset.brandName,
        targetAudience: preset.targetAudience,
        goal: preset.goal,
        imageDataUrl: dataUrl,
        imageMimeType: mimeType,
        imageFileName: `${preset.id}.jpg`,
        imageSizeBytes: sizeBytes,
      });
      refreshMetrics();
      scrollToElement('roast-workspace');
    } catch {
      setSubmission({
        ...INITIAL_SUBMISSION,
        mode: 'copy',
        copy: preset.copy,
        brandName: preset.brandName,
        targetAudience: preset.targetAudience,
        goal: preset.goal,
      });
      scrollToElement('roast-workspace');
    }
  };

  const handleSubmitRoast = async () => {
    setServerError(null);
    setIsLoading(true);
    setShowFixSection(false);
    setShowShareSection(false);

    analyticsService.track('ad_submitted', { mode: submission.mode });
    analyticsService.track('roast_started', { mode: submission.mode });
    refreshMetrics();

    try {
      const imageBase64 = submission.imageDataUrl
        ? submission.imageDataUrl.split(',')[1] || ''
        : '';

      const response = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: submission.mode,
          copy: submission.copy,
          brandName: submission.brandName,
          targetAudience: submission.targetAudience,
          goal: submission.goal,
          imageBase64: submission.mode === 'copy' ? '' : imageBase64,
          imageMimeType:
            submission.mode === 'copy' ? '' : submission.imageMimeType || '',
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.result) {
        throw new Error(
          payload.error ||
            'Something went wrong while roasting your ad. Please try again.'
        );
      }

      const result = payload.result as RoastResult;
      setRoastResult(result);
      setShowShareSection(true);

      analyticsService.track('roast_completed', {
        overallScore: result.overallScore,
        mode: result.inputMode,
      });
      analyticsService.track('result_viewed', {
        roastId: result.id,
      });

      if (incomingReferralCode) {
        const currentState = loadReferralStorageState();
        const { nextState, isNewCompletion } = recordUniqueReferralCompletion(
          currentState,
          incomingReferralCode
        );
        if (isNewCompletion) {
          saveReferralStorageState(nextState);
          analyticsService.track('referral_roast_completed', {
            refCode: incomingReferralCode,
          });
        }
      }

      refreshMetrics();
      scrollToElement('roast-report');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not reach the Roast UR AD engine. Your ad input is preserved below — please retry.';
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const referralUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://roast-ur-ad.app';
    return buildReferralUrl(origin, myReferralId);
  }, [myReferralId]);

  const handleTryAnotherAd = () => {
    setRoastResult(null);
    setShowFixSection(false);
    setShowShareSection(false);
    setServerError(null);
    scrollToElement('roast-workspace');
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0D0F12]">
      <Navbar
        onTryItNow={() => scrollToElement('roast-workspace')}
        onNavigateHome={() => setRoastResult(null)}
        hasActiveResult={Boolean(roastResult)}
      />

      <main>
        <HeroSection
          onRoastMyAdClick={() => scrollToElement('roast-workspace')}
          onLoadSampleAd={handleLoadSampleAd}
          referralCode={incomingReferralCode}
        />

        <AdUploadWorkspace
          submission={submission}
          onChange={setSubmission}
          onSubmit={handleSubmitRoast}
          onUploadStarted={() => {
            analyticsService.track('upload_started');
            refreshMetrics();
          }}
          onLoadSampleAd={handleLoadSampleAd}
          isSubmitting={isLoading}
          serverError={serverError}
        />

        {isLoading && <RoastLoadingView />}

        {!isLoading && roastResult && (
          <>
            <RoastResultsView
              result={roastResult}
              isFixOpen={showFixSection}
              onFixMyAd={() => {
                setShowFixSection(true);
                analyticsService.track('fix_ad_clicked', {
                  roastId: roastResult.id,
                });
                refreshMetrics();
                scrollToElement('fix-my-ad');
              }}
              onShareRoast={() => {
                setShowShareSection(true);
                analyticsService.track('share_clicked', {
                  channel: 'open_studio',
                });
                refreshMetrics();
                scrollToElement('share-roast-cards');
              }}
              onTryAnotherAd={handleTryAnotherAd}
            />

            {showFixSection && <FixMyAdSection result={roastResult} />}

            {showShareSection && (
              <ShareCardStudio
                result={roastResult}
                referralUrl={referralUrl}
                uploadedImageDataUrl={
                  submission.mode === 'copy' ? null : submission.imageDataUrl
                }
                onShareEvent={(channel) => {
                  analyticsService.track('share_clicked', { channel });
                  refreshMetrics();
                }}
                onDownloadEvent={(format) => {
                  analyticsService.track('result_downloaded', { format });
                  refreshMetrics();
                }}
              />
            )}
          </>
        )}

        <HowItWorksSection />

        <JammieDiscoverySection
          config={config}
          onViewed={() => {
            analyticsService.track('jammie_section_viewed');
            refreshMetrics();
          }}
          onExploreClick={() => {
            analyticsService.track('jammie_website_clicked');
            refreshMetrics();
          }}
          onWaitlistClick={() => {
            analyticsService.track('waitlist_clicked');
            refreshMetrics();
          }}
        />
      </main>

      <footer className="bg-[#F3F4F6] py-10 text-xs text-[#696F79]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-display text-lg font-black uppercase tracking-tight text-[#0D0F12]">
              Roast UR AD — Your Ad. Our AI. No Mercy. Useful Feedback.
            </p>
            <p className="mt-1">
              Built by Team MAJORS for The Next Bet Hackathon 2026 · Independent hackathon project made with Jammie
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#roast-workspace"
              onClick={(e) => {
                e.preventDefault();
                scrollToElement('roast-workspace');
              }}
              className="hover:text-[#0D0F12] hover:underline"
            >
              Roast Studio
            </a>
            <a
              href="#about-jammie"
              onClick={(e) => {
                e.preventDefault();
                scrollToElement('about-jammie');
              }}
              className="hover:text-[#0D0F12] hover:underline"
            >
              About Jammie
            </a>
            <button
              type="button"
              onClick={() => {
                refreshMetrics();
                setAnalyticsOpen(true);
              }}
              className="font-semibold text-[#B3122A] hover:text-[#0D0F12] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
            >
              Local Demo Metrics
            </button>
          </div>
        </div>
      </footer>

      <AnalyticsDrawer
        isOpen={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
        summary={analyticsSummary}
        onReset={() => {
          analyticsService.resetDemoMetrics();
          refreshMetrics();
        }}
      />
    </div>
  );
}
