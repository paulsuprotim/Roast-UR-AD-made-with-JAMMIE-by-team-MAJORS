import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Share2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';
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
import { Tilt3DCard } from './Tilt3DCard';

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
      className="studio-stage-bg border-b border-[#E3E5E8] py-12 sm:py-16"
    >
      <div className="perspective-stage mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20, rotateX: 5 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
          className="lift-stage rounded-[24px] border border-[#E3E5E8] bg-[#FFFFFF] p-6 text-[#0D0F12] sm:p-10"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E3E5E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#B3122A]">
                SHAREABLE ROAST CARDS
              </p>
              <h2 className="font-display mt-2 text-3xl font-black uppercase tracking-tight text-[#0D0F12] sm:text-4xl">
                Challenge friends to beat your score
              </h2>
              <p className="mt-1.5 text-sm text-[#474C55]">
                “{REFERRAL_SHARE_MESSAGE}”
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left: Live 3D Tilt Canvas Preview */}
            <div className="lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-full bg-[#F3F4F6] p-1.5">
                {(Object.keys(SHARE_CARD_FORMATS) as ShareCardFormat[]).map(
                  (fmt) => {
                    const info = SHARE_CARD_FORMATS[fmt];
                    const active = format === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormat(fmt)}
                        className={`relative flex-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F] ${
                          active
                            ? 'text-white'
                            : 'text-[#474C55] hover:text-[#0D0F12]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="share-format-pill"
                            transition={{
                              duration: JAMMIE_DURATIONS.spring,
                              ease: JAMMIE_CURVES.spring,
                            }}
                            className="absolute inset-0 rounded-full bg-[#D7192F] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{info.label}</span>
                      </button>
                    );
                  }
                )}
              </div>

              {/* Light Jammie Studio Stage Floor */}
              <div className="studio-stage-bg relative flex items-center justify-center rounded-2xl border border-[#E3E5E8] p-5 sm:p-7">
                <Tilt3DCard maxTilt={7} className="w-fit rounded-xl">
                  <canvas
                    ref={canvasRef}
                    data-testid="share-card-canvas"
                    aria-label={`Preview of ${SHARE_CARD_FORMATS[format].label} shareable roast card`}
                    className="max-h-[460px] w-auto max-w-full rounded-xl shadow-[0_20px_48px_-12px_rgba(58,27,74,0.35)]"
                  />
                </Tilt3DCard>
              </div>

              <p className="mt-2.5 text-center font-mono-tabular text-xs text-[#696F79]">
                Export resolution: {SHARE_CARD_FORMATS[format].subtitle} PNG
              </p>
            </div>

            {/* Right: Export & Share Controls */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div className="space-y-5">
                {uploadedImageDataUrl && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E3E5E8] bg-[#FFF4E2] p-4">
                    <input
                      type="checkbox"
                      checked={includeOriginalImage}
                      onChange={(e) => setIncludeOriginalImage(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded accent-[#D7192F]"
                    />
                    <span className="text-xs leading-relaxed text-[#474C55]">
                      <strong className="block text-sm text-[#0D0F12]">
                        Include my uploaded ad thumbnail on downloaded PNG
                      </strong>
                      Off by default for privacy. Public referral links never include your uploaded ad image.
                    </span>
                  </label>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7192F] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors duration-150 hover:bg-[#B3122A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PNG
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleNativeShare}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#3A1B4A] px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#4E2563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share Roast
                  </motion.button>
                </div>

                {/* Referral Share Link Box */}
                <div className="rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-4">
                  <p className="font-mono-tabular text-xs font-bold uppercase tracking-wide text-[#474C55]">
                    YOUR REFERRAL INVITE LINK
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      aria-label="Referral share link"
                      value={referralUrl}
                      className="min-h-[40px] flex-1 truncate rounded-xl border border-[#D9DCE1] bg-white px-3 py-2 font-mono-tabular text-xs text-[#0D0F12]"
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={handleCopyLink}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#3A1B4A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#4E2563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#F28C1B]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy Link
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Social Platform Channels */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShareEvent('whatsapp')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D9DCE1] bg-white px-4 py-2.5 text-xs font-bold text-[#0D0F12] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                  >
                    <span>Share on WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShareEvent('linkedin')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D9DCE1] bg-white px-4 py-2.5 text-xs font-bold text-[#0D0F12] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                  >
                    <span>Share on LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                {/* Instagram Honest Workflow Note */}
                <div className="rounded-2xl border border-[#E3E5E8] bg-[#FFF4E2] p-4 text-xs leading-relaxed text-[#474C55]">
                  <p className="flex items-center gap-1.5 font-bold text-[#0D0F12]">
                    <Instagram className="h-4 w-4 text-[#B3122A]" aria-hidden="true" />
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
                    className="rounded-xl bg-[#3A1B4A] px-4 py-3 text-xs font-medium text-[#FFF4E2]"
                  >
                    {shareFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
