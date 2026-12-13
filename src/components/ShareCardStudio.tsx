import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Share2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  buildLinkedInShareUrl,
  buildWhatsAppShareUrl,
  REFERRAL_SHARE_MESSAGE,
} from '../lib/referral';
import {
  renderShareCardToCanvas,
  SHARE_CARD_FORMATS,
} from '../lib/shareCardRenderer';
import type { RoastResult, ShareCardFormat } from '../types/roast';

interface ShareCardStudioProps {
  result: RoastResult;
  referralUrl: string;
  uploadedImageDataUrl: string | null;
  onShareEvent: (channel: string) => void;
  onDownloadEvent: (format: ShareCardFormat) => void;
}

export function ShareCardStudio({
  result,
  referralUrl,
  uploadedImageDataUrl,
  onShareEvent,
  onDownloadEvent,
}: ShareCardStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<ShareCardFormat>('instagram-feed');
  const [includeOriginalImage, setIncludeOriginalImage] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderShareCardToCanvas(canvas, {
      result,
      format,
      referralUrl,
      optionalAdImageUrl: uploadedImageDataUrl,
      includeOriginalImage,
    });
  }, [result, format, referralUrl, uploadedImageDataUrl, includeOriginalImage]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `roast-ur-ad-${format}-${result.overallScore.toFixed(1)}.png`;
    link.href = dataUrl;
    link.click();
    onDownloadEvent(format);
    setShareFeedback(
      format.startsWith('instagram')
        ? 'PNG downloaded. Open Instagram on your device and select this image to post or share to your Story.'
        : 'PNG downloaded and ready to attach to your post.'
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedLink(true);
      onShareEvent('copy_link');
      setShareFeedback('Referral share link copied to clipboard.');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setShareFeedback('Could not copy automatically — please copy the link below.');
    }
  };

  const handleNativeShare = async () => {
    onShareEvent('native_web_share');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Roast UR AD Score: ${result.overallScore.toFixed(1)}/10`,
          text: REFERRAL_SHARE_MESSAGE,
          url: referralUrl,
        });
        return;
      } catch {
        // User cancelled or native share unsupported for context; fall back to copy
      }
    }
    await handleCopyLink();
  };

  const whatsappUrl = buildWhatsAppShareUrl(referralUrl, result.overallScore);
  const linkedInUrl = buildLinkedInShareUrl(referralUrl);

  return (
    <section
      id="share-roast-cards"
      className="border-b border-[#FBF6EE]/10 bg-[#120E0E] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-3xl bg-[#FBF6EE] p-6 text-[#161212] shadow-2xl sm:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#161212]/10 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#E63946]">
                SHAREABLE ROAST CARDS
              </p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-[#161212] sm:text-3xl">
                Challenge friends to beat your score
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5049]">
                “{REFERRAL_SHARE_MESSAGE}”
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left: Live Canvas Preview */}
            <div className="lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#EFE6D8] p-1.5">
                {(Object.keys(SHARE_CARD_FORMATS) as ShareCardFormat[]).map(
                  (fmt) => {
                    const info = SHARE_CARD_FORMATS[fmt];
                    const active = format === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormat(fmt)}
                        className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946] ${
                          active
                            ? 'bg-[#161212] text-[#FBF6EE]'
                            : 'text-[#5C5049] hover:text-[#161212]'
                        }`}
                      >
                        {info.label}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="flex items-center justify-center rounded-2xl bg-[#161212] p-4 sm:p-6">
                <canvas
                  ref={canvasRef}
                  data-testid="share-card-canvas"
                  aria-label={`Preview of ${SHARE_CARD_FORMATS[format].label} shareable roast card`}
                  className="max-h-[460px] w-auto max-w-full rounded-xl shadow-xl"
                />
              </div>

              <p className="mt-2.5 text-center font-mono-tabular text-xs text-[#73655E]">
                Export resolution: {SHARE_CARD_FORMATS[format].subtitle} PNG
              </p>
            </div>

            {/* Right: Export & Share Controls */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div className="space-y-5">
                {uploadedImageDataUrl && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#161212]/10 bg-[#F4ECE0] p-4">
                    <input
                      type="checkbox"
                      checked={includeOriginalImage}
                      onChange={(e) => setIncludeOriginalImage(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded accent-[#E63946]"
                    />
                    <span className="text-xs leading-relaxed text-[#5C5049]">
                      <strong className="block text-sm text-[#161212]">
                        Include my uploaded ad thumbnail on downloaded PNG
                      </strong>
                      Off by default for privacy. Public referral links never include your uploaded ad image.
                    </span>
                  </label>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B2C] px-5 py-3 text-sm font-bold text-[#FBF6EE] shadow-md transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PNG
                  </button>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#161212] px-5 py-3 text-sm font-bold text-[#FBF6EE] transition-colors hover:bg-[#2C2424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share Roast
                  </button>
                </div>

                {/* Referral Share Link Box */}
                <div className="rounded-2xl border border-[#161212]/10 bg-[#F4ECE0] p-4">
                  <p className="text-xs font-bold tracking-wide text-[#5C5049]">
                    YOUR REFERRAL INVITE LINK
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      aria-label="Referral share link"
                      value={referralUrl}
                      className="min-h-[40px] flex-1 truncate rounded-xl border border-[#161212]/15 bg-[#FBF6EE] px-3 py-2 font-mono-tabular text-xs text-[#161212]"
                    />
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#161212] px-4 py-2 text-xs font-bold text-[#FBF6EE] transition-colors hover:bg-[#2C2424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FF6B2C]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Social Platform Channels */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShareEvent('whatsapp')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#161212]/15 bg-[#FBF6EE] px-4 py-2.5 text-xs font-bold text-[#161212] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    <span>Share on WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShareEvent('linkedin')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#161212]/15 bg-[#FBF6EE] px-4 py-2.5 text-xs font-bold text-[#161212] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    <span>Share on LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                {/* Instagram Honest Workflow Note */}
                <div className="rounded-2xl bg-[#EFE6D8] p-4 text-xs leading-relaxed text-[#5C5049]">
                  <p className="flex items-center gap-1.5 font-bold text-[#161212]">
                    <Instagram className="h-4 w-4 text-[#E63946]" aria-hidden="true" />
                    Instagram Feed & Story Workflow
                  </p>
                  <p className="mt-1">
                    Choose Instagram Feed (1080×1350) or Story (1080×1920), click{' '}
                    <strong>Download PNG</strong>, and post directly from your phone’s Instagram app. Roast UR AD never posts automatically on your behalf.
                  </p>
                </div>

                {shareFeedback && (
                  <p
                    role="status"
                    className="rounded-xl bg-[#161212] px-4 py-3 text-xs font-medium text-[#FBF6EE]"
                  >
                    {shareFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
