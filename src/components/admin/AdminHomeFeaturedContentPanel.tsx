import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import { useChurchContent } from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import type { HomeFeaturedContent } from '../../lib/homeFeaturedContent';
import {
  cleanupOwnedSiteAssetIfUnreferenced,
  collectSiteSettingsUrls,
} from '../../services/storageCleanup';
import { uploadStorageImage } from '../../services/storageService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white';

const labelClass =
  'block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200';

export function AdminHomeFeaturedContentPanel() {
  const { t } = useLanguage();
  const { homeFeaturedContent, siteSettings, updateSiteSettings } = useChurchContent();

  const [title, setTitle] = useState(homeFeaturedContent?.title ?? '');
  const [description, setDescription] = useState(homeFeaturedContent?.description ?? '');
  const [timing, setTiming] = useState(homeFeaturedContent?.timing ?? '');
  const [published, setPublished] = useState(homeFeaturedContent?.published ?? true);
  const [existingImageUrl, setExistingImageUrl] = useState<string>(
    homeFeaturedContent?.imageUrl ?? ''
  );

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync form when saved record loads from Supabase
  useEffect(() => {
    if (!homeFeaturedContent) return;
    setTitle(homeFeaturedContent.title);
    setDescription(homeFeaturedContent.description);
    setTiming(homeFeaturedContent.timing);
    setPublished(homeFeaturedContent.published);
    setExistingImageUrl(homeFeaturedContent.imageUrl ?? '');
    setImageRemoved(false);
  }, [homeFeaturedContent]);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const clearPendingFile = () => {
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(null);
    setPendingPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSuccess('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        t(
          'Please upload a valid JPG, JPEG, PNG, or WEBP image.',
          'சரியான JPG, JPEG, PNG அல்லது WEBP படத்தைப் பதிவேற்றவும்.'
        )
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(
        t(
          'Image size must be 5 MB or smaller.',
          'படத்தின் அளவு 5 MB அல்லது அதற்குள் இருக்க வேண்டும்.'
        )
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    clearPendingFile();
    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setImageRemoved(false);
  };

  const handleRemoveImage = () => {
    clearPendingFile();
    setImageRemoved(true);
    setExistingImageUrl('');
  };

  const previewImageSrc = pendingPreviewUrl
    ? pendingPreviewUrl
    : imageRemoved
      ? ''
      : existingImageUrl;

  const handleSave = async (nextPublished?: boolean) => {
    if (saving) return;
    setError('');
    setSuccess('');

    const finalPublished = nextPublished !== undefined ? nextPublished : published;
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanTiming = timing.trim();

    if (!cleanTitle && !cleanDescription && !previewImageSrc) {
      setError(
        t(
          'Please upload an image or enter a title / description before saving.',
          'சேமிக்கும் முன் படம் அல்லது தலைப்பு / விவரத்தை உள்ளிடவும்.'
        )
      );
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = imageRemoved ? undefined : existingImageUrl.trim() || undefined;

      if (pendingFile) {
        const uploaded = await uploadStorageImage('site-assets', pendingFile, {
          folder: 'home-featured',
        });
        finalImageUrl = uploaded.publicUrl;
      }

      const payload: HomeFeaturedContent = {
        id: homeFeaturedContent?.id || `home-featured-${Date.now()}`,
        title: cleanTitle,
        description: cleanDescription,
        timing: cleanTiming,
        ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}),
        published: finalPublished,
        updatedAt: new Date().toISOString(),
      };

      const previousImageUrl = homeFeaturedContent?.imageUrl;
      const nextFeaturedJson = JSON.stringify(payload);
      await updateSiteSettings({
        homeFeaturedContent: nextFeaturedJson,
      });

      if (previousImageUrl && previousImageUrl !== finalImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          homeFeaturedContent: nextFeaturedJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', previousImageUrl, activeUrls);
      }

      clearPendingFile();
      setPublished(finalPublished);
      setExistingImageUrl(finalImageUrl ?? '');
      setImageRemoved(false);
      setSuccess(
        finalPublished
          ? t(
              'Featured content saved and published to the Home Page.',
              'சிறப்பு அறிவிப்பு சேமிக்கப்பட்டு முகப்புப் பக்கத்தில் வெளியிடப்பட்டது.'
            )
          : t(
              'Featured content saved as unpublished draft (hidden from public Home Page).',
              'சிறப்பு அறிவிப்பு வரைவாகச் சேமிக்கப்பட்டது.'
            )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not save featured content.', 'சிறப்பு அறிவிப்பைச் சேமிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      const previousImageUrl = homeFeaturedContent?.imageUrl;
      await updateSiteSettings({
        homeFeaturedContent: '',
      });
      if (previousImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          homeFeaturedContent: '',
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', previousImageUrl, activeUrls);
      }
      clearPendingFile();
      setTitle('');
      setDescription('');
      setTiming('');
      setExistingImageUrl('');
      setImageRemoved(false);
      setPublished(false);
      setConfirmDeleteOpen(false);
      setSuccess(
        t('Featured content deleted.', 'சிறப்பு அறிவிப்பு நீக்கப்பட்டது.')
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not delete featured content.', 'சிறப்பு அறிவிப்பை நீக்க முடியவில்லை.')
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Daily Manna · Right-Side Card', 'தினசரி மன்னா · வலது பக்க அட்டை')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Home Page Featured Content', 'முகப்பு சிறப்பு அறிவிப்பு')}
          </h2>
          <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
            {t(
              'Upload a poster image with title, description, and timing to display dynamically beside the Daily Manna image on the Home Page.',
              'முகப்புப் பக்கத்தில் தினசரி மன்னா படத்தின் வலதுபுறம் காட்டப்படும் சிறப்பு அறிவிப்பு / ஊழிய தகவலை நிர்வகிக்கவும்.'
            )}
          </p>
        </div>

        {homeFeaturedContent && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-tamil text-xs font-bold ${
              homeFeaturedContent.published
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
            }`}
          >
            {homeFeaturedContent.published ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {homeFeaturedContent.published
                ? t('Published', 'வெளியிடப்பட்டது')
                : t('Unpublished Draft', 'வெளியிடப்படாத வரைவு')}
            </span>
          </span>
        )}
      </div>

      {/* Form + Live Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-5">
          {/* Upload Image */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
            <p className={labelClass}>
              {t('1. Upload Image (JPG, JPEG, PNG, WEBP · max 5 MB)', '1. படம் பதிவேற்றுக (JPG, PNG, WEBP · அதிகபட்சம் 5 MB)')}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1D4E89] bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-[#1D4E89] hover:bg-[#1D4E89]/5 dark:border-[#F4B41A] dark:bg-[#10285A] dark:text-[#F4B41A]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {previewImageSrc
                    ? t('Replace Image', 'படத்தை மாற்று')
                    : t('Upload Image', 'படம் பதிவேற்று')}
                </span>
              </button>
              {previewImageSrc && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-[#10285A] dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Remove Image', 'படத்தை நீக்கு')}</span>
                </button>
              )}
            </div>
            {pendingFile && (
              <p className="mt-2 font-tamil text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {t('Selected:', 'தேர்ந்தெடுக்கப்பட்டது:')} {pendingFile.name}
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label htmlFor="hfc-title" className={labelClass}>
              {t('2. Title / Name', '2. தலைப்பு / பெயர்')}
            </label>
            <input
              id="hfc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Special Miracle and Healing Service"
              className={inputClass}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="hfc-description" className={labelClass}>
              {t('3. Description / Details', '3. விவரம் / தகவல்கள்')}
            </label>
            <textarea
              id="hfc-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter complete announcement or ministry service details..."
              className={inputClass}
            />
          </div>

          {/* Timing */}
          <div>
            <label htmlFor="hfc-timing" className={labelClass}>
              {t('4. Timing', '4. நேரம்')}
            </label>
            <input
              id="hfc-timing"
              type="text"
              value={timing}
              onChange={(e) => setTiming(e.target.value)}
              placeholder="Sunday | 6:00 PM – 8:00 PM"
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{success}</span>
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(true)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#F4B41A] dark:text-[#0B1E47] dark:hover:bg-[#E0A10C]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving ? t('Saving...', 'சேமிக்கிறது...') : t('Save & Publish', 'சேமி & வெளியிடு')}
              </span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-slate-700 hover:border-[#F4B41A] disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Unpublish', 'வெளியீட்டை நிறுத்து')}</span>
            </button>
            {homeFeaturedContent && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Delete featured content"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 font-tamil text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/30 dark:bg-[#0B1E47] dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Delete', 'நீக்கு')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Preview of Right-Side Home Card */}
        <div className="space-y-3 xl:col-span-7">
          <div className="inline-flex items-center gap-2 font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('Live Card Preview (Home Page · Right Side)', 'முகப்பு அட்டை நேரடி முன்னோட்டம்')}</span>
          </div>

          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 sm:p-6 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
            <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 shadow-sm md:grid-cols-12 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              {/* Poster Image (object-contain) */}
              <div className="flex items-center justify-center bg-white p-4 md:col-span-5 dark:bg-[#10234F]/60">
                {previewImageSrc ? (
                  <img
                    src={previewImageSrc}
                    alt={title || 'Featured preview'}
                    className="block h-auto max-h-[300px] w-full rounded-2xl object-contain"
                  />
                ) : (
                  <div className="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 text-slate-400 dark:border-[#E5B52E]/20">
                    <ImageIcon className="h-7 w-7" aria-hidden="true" />
                    <span className="font-tamil text-xs">
                      {t('No image uploaded', 'படம் பதிவேற்றப்படவில்லை')}
                    </span>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-col justify-center p-6 sm:p-7 md:col-span-7">
                <h3 className="font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                  {title.trim() || t('Announcement Title', 'அறிவிப்பு தலைப்பு')}
                </h3>
                {description.trim() && (
                  <p className="mt-3 whitespace-pre-line font-tamil text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-200">
                    {description.trim()}
                  </p>
                )}
                {timing.trim() && (
                  <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 font-tamil text-xs font-bold text-[#1D4E89] shadow-xs dark:bg-[#10234F] dark:text-[#E5B52E]">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{timing.trim()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-hfc-dialog-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3
              id="delete-hfc-dialog-title"
              className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white"
            >
              {t('Delete Featured Content?', 'சிறப்பு அறிவிப்பை நீக்கவா?')}
            </h3>
            <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                `Are you sure you want to delete "${homeFeaturedContent?.title || 'this featured content'}"? It will be removed from the Home Page.`,
                'இந்த சிறப்பு அறிவிப்பை நிச்சயமாக நீக்க விரும்புகிறீர்களா?'
              )}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700 hover:border-slate-300 disabled:opacity-60 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200"
              >
                {t('Cancel', 'ரத்து')}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-rose-600 px-5 py-2 font-tamil text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
