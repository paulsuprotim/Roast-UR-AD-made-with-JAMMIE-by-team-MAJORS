import {
  AlertCircle,
  Flame,
  ImagePlus,
  RefreshCw,
  Trash2,
  Type as TypeIcon,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { SAMPLE_AD_PRESETS } from '../data/sampleAds';
import { JAMMIE_CURVES, JAMMIE_DURATIONS } from '../lib/motion';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  validateAdSubmission,
} from '../lib/rubric';
import type {
  AdSubmissionInput,
  AdvertisingGoal,
  InputMode,
  TargetAudience,
} from '../types/roast';

interface AdUploadWorkspaceProps {
  submission: AdSubmissionInput;
  onChange: (next: AdSubmissionInput) => void;
  onSubmit: () => void;
  onUploadStarted: () => void;
  onLoadSampleAd: (presetId: string) => void;
  isSubmitting: boolean;
  serverError: string | null;
}

const GOALS: AdvertisingGoal[] = [
  'Brand Awareness',
  'Product Sales',
  'Website Traffic',
  'Engagement',
  'Product Launch',
];

const AUDIENCES: TargetAudience[] = [
  'Students',
  'Young Professionals',
  'Families',
  'Business Owners',
  'General Audience',
  'Other',
];

export function AdUploadWorkspace({
  submission,
  onChange,
  onSubmit,
  onUploadStarted,
  onLoadSampleAd,
  isSubmitting,
  serverError,
}: AdUploadWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const uploadTrackedRef = useRef(false);

  const notifyUploadStartedOnce = () => {
    if (!uploadTrackedRef.current) {
      uploadTrackedRef.current = true;
      onUploadStarted();
    }
  };

  const handleModeChange = (mode: InputMode) => {
    setLocalError(null);
    onChange({ ...submission, mode });
  };

  const processFile = (file: File) => {
    setLocalError(null);
    notifyUploadStartedOnce();

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      setLocalError(
        'Unsupported file format. Please upload a JPG, PNG, or WEBP image.'
      );
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setLocalError(
        'That image is over 8 MB. Please upload a smaller JPG, PNG, or WEBP.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) {
        setLocalError('Could not read the selected image file.');
        return;
      }
      onChange({
        ...submission,
        imageDataUrl: dataUrl,
        imageMimeType: file.type,
        imageFileName: file.name,
        imageSizeBytes: file.size,
      });
    };
    reader.onerror = () => {
      setLocalError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemoveImage = () => {
    setLocalError(null);
    onChange({
      ...submission,
      imageDataUrl: null,
      imageMimeType: null,
      imageFileName: null,
      imageSizeBytes: null,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const check = validateAdSubmission({
      mode: submission.mode,
      copy: submission.copy,
      hasImage: Boolean(submission.imageDataUrl),
      mimeType: submission.imageMimeType,
      fileSizeBytes: submission.imageSizeBytes,
    });
    if (!check.valid) {
      setLocalError(
        check.error ?? 'Please check your ad inputs before submitting.'
      );
      return;
    }
    onSubmit();
  };

  const showImageSection =
    submission.mode === 'image' || submission.mode === 'both';
  const showCopySection =
    submission.mode === 'copy' || submission.mode === 'both';

  const displayedError = localError || serverError;

  return (
    <section
      id="roast-workspace"
      className="border-b border-[#E3E5E8] bg-[#FFFFFF] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold tracking-wide text-[#B3122A]">
              ROAST UR AD STUDIO
            </p>
            <h2 className="font-display mt-1 text-balance text-4xl font-black uppercase tracking-tight text-[#0D0F12] sm:text-5xl">
              Drop your ad in the hot seat
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono-tabular text-[#696F79]">Quick test:</span>
            {SAMPLE_AD_PRESETS.map((preset) => (
              <motion.button
                key={preset.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.1 }}
                onClick={() => onLoadSampleAd(preset.id)}
                className="shrink-0 whitespace-nowrap rounded-full border border-[#E3E5E8] bg-[#F3F4F6] px-3.5 py-1.5 font-medium text-[#23272E] transition-colors duration-150 hover:border-[#D7192F]/50 hover:bg-[#FFF4E2] hover:text-[#B3122A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
              >
                {preset.title}
              </motion.button>
            ))}
          </div>
        </div>

        <motion.form
          onSubmit={handleFormSubmit}
          noValidate
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: JAMMIE_DURATIONS.enter, ease: JAMMIE_CURVES.enter }}
          className="lift-2 rounded-[24px] border border-[#E3E5E8] bg-[#FFFFFF] p-5 text-[#0D0F12] sm:p-8"
        >
          {/* Mode Segmented Switcher with sliding 3D spring pill */}
          <div className="mb-6">
            <span className="mb-2 block font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#474C55]">
              Choose input type
            </span>
            <div
              role="tablist"
              aria-label="Advertisement input mode"
              className="grid grid-cols-1 gap-1.5 rounded-2xl bg-[#F3F4F6] p-1.5 sm:grid-cols-3"
            >
              {(
                [
                  { id: 'both', label: 'Both Image + Copy', icon: ImagePlus },
                  { id: 'image', label: 'Upload Ad Image', icon: Upload },
                  { id: 'copy', label: 'Paste Ad Copy', icon: TypeIcon },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = submission.mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleModeChange(tab.id)}
                    className={`relative flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F] ${
                      active
                        ? 'text-white'
                        : 'text-[#474C55] hover:text-[#0D0F12]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="upload-mode-pill"
                        transition={{
                          duration: JAMMIE_DURATIONS.spring,
                          ease: JAMMIE_CURVES.spring,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#D7192F] shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image Upload Zone with 3D Drag Lift */}
          <AnimatePresence mode="popLayout" initial={false}>
            {showImageSection && (
              <motion.div
                key="image-zone"
                initial={{ opacity: 0, y: 12, rotateX: 5 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: JAMMIE_CURVES.enter }}
                className="perspective-stage mb-6"
              >
                <label
                  htmlFor="ad-image-input"
                  className="mb-2 block text-sm font-bold text-[#0D0F12]"
                >
                  Advertisement Image{' '}
                  <span className="font-normal text-[#696F79]">
                    (JPG, PNG, or WEBP · max 8 MB)
                  </span>
                </label>

                <input
                  ref={fileInputRef}
                  id="ad-image-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileInputChange}
                  className="sr-only"
                />

                {!submission.imageDataUrl ? (
                  <motion.div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    animate={
                      isDragging
                        ? { scale: 1.015, rotateX: 2, y: -3 }
                        : { scale: 1, rotateX: 0, y: 0 }
                    }
                    transition={{ duration: 0.2, ease: JAMMIE_CURVES.spring }}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                      isDragging
                        ? 'border-[#D7192F] bg-[#FFF4E2] shadow-md'
                        : 'border-[#D9DCE1] bg-[#FFF4E2]/55 hover:border-[#D7192F]/60'
                    }`}
                  >
                    <motion.div
                      whileHover={{ rotate: -4, scale: 1.06 }}
                      className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D7192F] text-white shadow-sm"
                    >
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </motion.div>
                    <p className="text-sm font-bold text-[#0D0F12]">
                      Drag and drop your ad creative here
                    </p>
                    <p className="mt-1 text-xs text-[#696F79]">
                      Social feed, story, banner, or poster creative
                    </p>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 min-h-[44px] rounded-full bg-[#3A1B4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[#4E2563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                    >
                      Browse Image File
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: JAMMIE_DURATIONS.pop, ease: JAMMIE_CURVES.pop }}
                    className="overflow-hidden rounded-2xl border border-[#E3E5E8] bg-[#F3F4F6] p-4"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="w-full shrink-0 overflow-hidden rounded-xl bg-[#E8EAED] shadow-sm sm:w-44">
                        <img
                          src={submission.imageDataUrl}
                          alt="Uploaded advertisement creative preview"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#0D0F12]">
                            {submission.imageFileName || 'Selected ad image'}
                          </p>
                          <p className="mt-0.5 font-mono-tabular text-xs text-[#696F79]">
                            {submission.imageMimeType
                              ?.replace('image/', '')
                              .toUpperCase() || 'IMAGE'}
                            {submission.imageSizeBytes
                              ? ` · ${(submission.imageSizeBytes / 1024).toFixed(0)} KB`
                              : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D9DCE1] bg-white px-4 py-2 text-xs font-semibold text-[#0D0F12] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            Replace Image
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D7192F]/30 bg-[#D7192F]/10 px-4 py-2 text-xs font-semibold text-[#B3122A] transition-colors hover:bg-[#D7192F]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ad Copy Input */}
          <AnimatePresence mode="popLayout" initial={false}>
            {showCopySection && (
              <motion.div
                key="copy-zone"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: JAMMIE_CURVES.enter }}
                className="mb-6"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="ad-copy-textarea"
                    className="block text-sm font-bold text-[#0D0F12]"
                  >
                    Advertisement Copy
                  </label>
                  <span className="font-mono-tabular text-xs text-[#696F79]">
                    {submission.copy.length} chars
                  </span>
                </div>
                <textarea
                  id="ad-copy-textarea"
                  rows={4}
                  value={submission.copy}
                  onChange={(e) => {
                    notifyUploadStartedOnce();
                    setLocalError(null);
                    onChange({ ...submission, copy: e.target.value });
                  }}
                  placeholder="Paste your headline, primary ad text, and call-to-action here..."
                  className="w-full rounded-2xl border border-[#D9DCE1] bg-[#F3F4F6] px-4 py-3 text-sm leading-relaxed text-[#0D0F12] placeholder:text-[#696F79] transition-colors focus:border-[#D7192F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D7192F]/10"
                />
                {submission.mode === 'copy' && (
                  <p className="mt-1.5 text-xs text-[#696F79]">
                    Text-only mode: Visual presentation will be marked as not assessed.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Optional Context Fields */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="brand-name-input"
                className="mb-1.5 block font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#474C55]"
              >
                Brand Name (Optional)
              </label>
              <input
                id="brand-name-input"
                type="text"
                value={submission.brandName}
                onChange={(e) =>
                  onChange({ ...submission, brandName: e.target.value })
                }
                placeholder="e.g. Sunstone Coffee"
                className="min-h-[44px] w-full rounded-xl border border-[#D9DCE1] bg-[#F3F4F6] px-3.5 py-2 text-sm text-[#0D0F12] placeholder:text-[#696F79] focus:border-[#D7192F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D7192F]/10"
              />
            </div>

            <div>
              <label
                htmlFor="audience-select"
                className="mb-1.5 block font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#474C55]"
              >
                Target Audience (Optional)
              </label>
              <select
                id="audience-select"
                value={submission.targetAudience}
                onChange={(e) =>
                  onChange({
                    ...submission,
                    targetAudience: e.target.value as TargetAudience | '',
                  })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D9DCE1] bg-[#F3F4F6] px-3 py-2 text-sm text-[#0D0F12] focus:border-[#D7192F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D7192F]/10"
              >
                <option value="">Any / Not specified</option>
                {AUDIENCES.map((aud) => (
                  <option key={aud} value={aud}>
                    {aud}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="goal-select"
                className="mb-1.5 block font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#474C55]"
              >
                Advertising Goal (Optional)
              </label>
              <select
                id="goal-select"
                value={submission.goal}
                onChange={(e) =>
                  onChange({
                    ...submission,
                    goal: e.target.value as AdvertisingGoal | '',
                  })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D9DCE1] bg-[#F3F4F6] px-3 py-2 text-sm text-[#0D0F12] focus:border-[#D7192F] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D7192F]/10"
              >
                <option value="">Any / Not specified</option>
                {GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Validation / Server Error Banner */}
          {displayedError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-[#D7192F]/25 bg-[#D7192F]/10 p-4 text-sm text-[#9E0F1F]"
            >
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#D7192F]"
                aria-hidden="true"
              />
              <div className="flex-1">
                <p className="font-bold">Hold up — couldn’t roast that yet</p>
                <p className="mt-0.5 text-xs leading-relaxed sm:text-sm">
                  {displayedError}
                </p>
              </div>
            </div>
          )}

          {/* Primary Submit CTA */}
          <div className="flex flex-col items-stretch justify-between gap-4 border-t border-[#E3E5E8] pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-[#696F79]">
              Your uploaded ad stays private and is never published automatically.
            </p>
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.12 }}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D7192F] px-8 py-3.5 text-sm font-bold tracking-wide text-white shadow-md transition-colors duration-100 hover:bg-[#B3122A] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7192F]"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              {serverError ? 'RETRY ROAST 🔥' : 'ROAST UR AD 🔥'}
            </motion.button>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
