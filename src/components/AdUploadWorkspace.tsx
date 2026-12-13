import {
  AlertCircle,
  Flame,
  ImagePlus,
  RefreshCw,
  Trash2,
  Type as TypeIcon,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { SAMPLE_AD_PRESETS } from '../data/sampleAds';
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
      setLocalError('Unsupported file format. Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setLocalError('That image is over 8 MB. Please upload a smaller JPG, PNG, or WEBP.');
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
      setLocalError(check.error ?? 'Please check your ad inputs before submitting.');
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
      className="border-b border-[#FBF6EE]/10 bg-[#120E0E] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#FF6B2C]">
              ROAST UR AD STUDIO
            </p>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#FBF6EE] sm:text-4xl">
              Drop your ad in the hot seat
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#9C8E85]">Quick test:</span>
            {SAMPLE_AD_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadSampleAd(preset.id)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#FBF6EE]/15 bg-[#1C1616] px-3 py-1.5 font-medium text-[#FBF6EE] transition-colors hover:border-[#FF6B2C]/60 hover:text-[#FF6B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
              >
                {preset.title}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="rounded-3xl bg-[#FBF6EE] p-5 text-[#161212] shadow-2xl sm:p-8"
        >
          {/* Mode Segmented Switcher */}
          <div className="mb-6">
            <span className="mb-2 block text-xs font-bold tracking-wide text-[#5C5049]">
              CHOOSE INPUT TYPE
            </span>
            <div
              role="tablist"
              aria-label="Advertisement input mode"
              className="grid grid-cols-1 gap-1.5 rounded-2xl bg-[#EFE6D8] p-1.5 sm:grid-cols-3"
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
                    className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946] ${
                      active
                        ? 'bg-[#161212] text-[#FBF6EE] shadow-sm'
                        : 'text-[#5C5049] hover:text-[#161212]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image Upload Zone */}
          {showImageSection && (
            <div className="mb-6">
              <label
                htmlFor="ad-image-input"
                className="mb-2 block text-sm font-bold text-[#161212]"
              >
                Advertisement Image{' '}
                <span className="font-normal text-[#73655E]">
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
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                    isDragging
                      ? 'border-[#E63946] bg-[#E63946]/5'
                      : 'border-[#161212]/20 bg-[#F4ECE0] hover:border-[#E63946]/60'
                  }`}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#161212] text-[#FBF6EE]">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-[#161212]">
                    Drag and drop your ad creative here
                  </p>
                  <p className="mt-1 text-xs text-[#73655E]">
                    Social feed, story, banner, or poster creative
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 min-h-[44px] rounded-xl bg-[#161212] px-5 py-2.5 text-sm font-semibold text-[#FBF6EE] transition-colors hover:bg-[#2C2424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                  >
                    Browse Image File
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-[#161212]/15 bg-[#F4ECE0] p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="w-full shrink-0 overflow-hidden rounded-xl bg-[#E8DFD1] sm:w-44">
                      <img
                        src={submission.imageDataUrl}
                        alt="Uploaded advertisement creative preview"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#161212]">
                          {submission.imageFileName || 'Selected ad image'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#73655E]">
                          {submission.imageMimeType?.replace('image/', '').toUpperCase() || 'IMAGE'}
                          {submission.imageSizeBytes
                            ? ` · ${(submission.imageSizeBytes / 1024).toFixed(0)} KB`
                            : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#161212]/20 bg-[#FBF6EE] px-3.5 py-2 text-xs font-semibold text-[#161212] transition-colors hover:bg-[#EFE6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          Replace Image
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E63946]/30 bg-[#E63946]/10 px-3.5 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#E63946]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Ad Copy Input */}
          {showCopySection && (
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="ad-copy-textarea"
                  className="block text-sm font-bold text-[#161212]"
                >
                  Advertisement Copy
                </label>
                <span className="font-mono-tabular text-xs text-[#73655E]">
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
                className="w-full rounded-2xl border border-[#161212]/15 bg-[#F4ECE0] px-4 py-3 text-sm leading-relaxed text-[#161212] placeholder:text-[#8A7B72] focus:border-[#E63946] focus:bg-[#FBF6EE] focus:outline-none"
              />
              {submission.mode === 'copy' && (
                <p className="mt-1.5 text-xs text-[#73655E]">
                  Text-only mode: Visual presentation will be marked as not assessed.
                </p>
              )}
            </div>
          )}

          {/* Optional Context Fields */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="brand-name-input"
                className="mb-1.5 block text-xs font-bold text-[#5C5049]"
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
                className="min-h-[44px] w-full rounded-xl border border-[#161212]/15 bg-[#F4ECE0] px-3.5 py-2 text-sm text-[#161212] placeholder:text-[#8A7B72] focus:border-[#E63946] focus:bg-[#FBF6EE] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="audience-select"
                className="mb-1.5 block text-xs font-bold text-[#5C5049]"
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
                className="min-h-[44px] w-full rounded-xl border border-[#161212]/15 bg-[#F4ECE0] px-3 py-2 text-sm text-[#161212] focus:border-[#E63946] focus:bg-[#FBF6EE] focus:outline-none"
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
                className="mb-1.5 block text-xs font-bold text-[#5C5049]"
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
                className="min-h-[44px] w-full rounded-xl border border-[#161212]/15 bg-[#F4ECE0] px-3 py-2 text-sm text-[#161212] focus:border-[#E63946] focus:bg-[#FBF6EE] focus:outline-none"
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
              className="mb-6 flex items-start gap-3 rounded-2xl border border-[#E63946]/30 bg-[#E63946]/10 p-4 text-sm text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E63946]" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold">Hold up — couldn’t roast that yet</p>
                <p className="mt-0.5 text-xs leading-relaxed sm:text-sm">
                  {displayedError}
                </p>
              </div>
            </div>
          )}

          {/* Primary Submit CTA */}
          <div className="flex flex-col items-stretch justify-between gap-4 border-t border-[#161212]/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-[#73655E]">
              Your uploaded ad stays private and is never published automatically.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B2C] px-8 py-3.5 text-base font-extrabold text-[#FBF6EE] shadow-lg shadow-[#E63946]/20 transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63946]"
            >
              <Flame className="h-5 w-5" aria-hidden="true" />
              {serverError ? 'RETRY ROAST 🔥' : 'ROAST UR AD 🔥'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
