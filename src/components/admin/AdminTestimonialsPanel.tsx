import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useChurchContent } from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import type { ManagedTestimonialRecord } from '../../lib/managedTestimonials';
import {
  cleanupOwnedSiteAssetIfUnreferenced,
  collectSiteSettingsUrls,
} from '../../services/storageCleanup';
import { uploadStorageImage } from '../../services/storageService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white';

const labelClass =
  'block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200';

export function AdminTestimonialsPanel() {
  const { t } = useLanguage();
  const { managedTestimonials, customTestimonies, siteSettings, updateSiteSettings } = useChurchContent();

  // Merge any legacy DB testimonies not already in managedTestimonials (zero data loss)
  const allItems: ManagedTestimonialRecord[] = (() => {
    const existingIds = new Set(managedTestimonials.map((item) => item.id));
    const extras: ManagedTestimonialRecord[] = customTestimonies
      .filter((item) => !existingIds.has(item.id))
      .map((item, idx) => ({
        id: item.id,
        authorName: item.authorName,
        location: item.location || '',
        quote: item.quote,
        published: true,
        displayOrder: managedTestimonials.length + idx,
      }));
    return [...managedTestimonials, ...extras].sort(
      (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    );
  })();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [quote, setQuote] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(allItems.length);
  const [published, setPublished] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingDelete, setPendingDelete] = useState<ManagedTestimonialRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const clearPendingImage = () => {
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(null);
    setPendingPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    clearPendingImage();
    setEditingId(null);
    setAuthorName('');
    setLocation('');
    setQuote('');
    setDisplayOrder(allItems.length);
    setPublished(true);
    setExistingImageUrl('');
    setImageRemoved(false);
    setError('');
  };

  const handleStartEdit = (item: ManagedTestimonialRecord) => {
    clearPendingImage();
    setEditingId(item.id);
    setAuthorName(item.authorName);
    setLocation(item.location || '');
    setQuote(item.quote);
    setDisplayOrder(item.displayOrder ?? 0);
    setPublished(item.published !== false);
    setExistingImageUrl(item.imageUrl || '');
    setImageRemoved(false);
    setError('');
    setSuccess('');
    document
      .getElementById('admin-testimonials-cms')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePickImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(t('Please select a JPG, PNG, or WEBP image.', 'சரியான JPG, PNG அல்லது WEBP படத்தைத் தேர்ந்தெடுக்கவும்.'));
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError(t('Image size must be 5 MB or smaller.', 'படத்தின் அளவு 5 MB அல்லது அதற்குள் இருக்க வேண்டும்.'));
      e.target.value = '';
      return;
    }
    clearPendingImage();
    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setImageRemoved(false);
  };

  const persistList = async (next: ManagedTestimonialRecord[]) => {
    const normalized = [...next]
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((item, idx) => ({ ...item, displayOrder: idx }));
    await updateSiteSettings({
      testimonialsCatalog: JSON.stringify(normalized),
    });
  };

  const handleSave = async (overridePublished?: boolean) => {
    if (saving) return;
    setError('');
    setSuccess('');

    if (authorName.trim().length < 2) {
      setError(t("Please enter the person's name.", 'பெயரை உள்ளிடவும்.'));
      return;
    }
    if (quote.trim().length < 5) {
      setError(t('Please enter the testimonial content.', 'சாட்சியை உள்ளிடவும்.'));
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = imageRemoved ? undefined : existingImageUrl.trim() || undefined;
      if (pendingFile) {
        const uploaded = await uploadStorageImage('site-assets', pendingFile, {
          folder: 'testimonials',
        });
        finalImageUrl = uploaded.publicUrl;
      }

      const record: ManagedTestimonialRecord = {
        id: editingId || `testimony-${Date.now()}`,
        authorName: authorName.trim(),
        location: location.trim(),
        quote: quote.trim(),
        ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}),
        published: overridePublished !== undefined ? overridePublished : published,
        displayOrder: Number.isFinite(displayOrder) ? displayOrder : allItems.length,
      };

      const previousImageUrl = editingId
        ? allItems.find((item) => item.id === editingId)?.imageUrl
        : undefined;
      const nextList = editingId
        ? allItems.map((item) => (item.id === editingId ? record : item))
        : [...allItems, record];

      const nextCatalogJson = JSON.stringify(
        [...nextList]
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
          .map((item, idx) => ({ ...item, displayOrder: idx }))
      );
      await updateSiteSettings({
        testimonialsCatalog: nextCatalogJson,
      });
      if (previousImageUrl && previousImageUrl !== finalImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          testimonialsCatalog: nextCatalogJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', previousImageUrl, activeUrls);
      }
      resetForm();
      setSuccess(
        editingId
          ? t(`Updated testimonial by "${record.authorName}".`, `"${record.authorName}" சாட்சி புதுப்பிக்கப்பட்டது.`)
          : t(`Added testimonial by "${record.authorName}".`, `"${record.authorName}" சாட்சி சேர்க்கப்பட்டது.`)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not save testimonial.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: ManagedTestimonialRecord) => {
    setBusyId(item.id);
    setError('');
    try {
      const nextList = allItems.map((tItem) =>
        tItem.id === item.id ? { ...tItem, published: !tItem.published } : tItem
      );
      await persistList(nextList);
      setSuccess(
        !item.published
          ? t(`Published testimonial by "${item.authorName}".`, `"${item.authorName}" வெளியிடப்பட்டது.`)
          : t(`Unpublished testimonial by "${item.authorName}".`, `"${item.authorName}" மறைக்கப்பட்டது.`)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not update status.', 'மாற்ற முடியவில்லை.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const idx = allItems.findIndex((item) => item.id === id);
    const swapIdx = idx + dir;
    if (idx === -1 || swapIdx < 0 || swapIdx >= allItems.length) return;
    setBusyId(id);
    setError('');
    try {
      const next = [...allItems];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      await persistList(next.map((item, i) => ({ ...item, displayOrder: i })));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not reorder testimonials.', 'வரிசைப்படுத்த முடியவில்லை.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setError('');
    try {
      const removedImageUrl = pendingDelete.imageUrl;
      const nextList = allItems.filter((item) => item.id !== pendingDelete.id);
      const nextCatalogJson = JSON.stringify(
        [...nextList]
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
          .map((item, idx) => ({ ...item, displayOrder: idx }))
      );
      await updateSiteSettings({
        testimonialsCatalog: nextCatalogJson,
      });
      if (removedImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          testimonialsCatalog: nextCatalogJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedImageUrl, activeUrls);
      }
      if (editingId === pendingDelete.id) resetForm();
      const name = pendingDelete.authorName;
      setPendingDelete(null);
      setSuccess(t(`Deleted testimonial by "${name}".`, `"${name}" சாட்சி நீக்கப்பட்டது.`));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete testimonial.', 'நீக்க முடியவில்லை.'));
    } finally {
      setDeleting(false);
    }
  };

  const previewImg = pendingPreviewUrl
    ? pendingPreviewUrl
    : imageRemoved
      ? ''
      : existingImageUrl;

  return (
    <div
      id="admin-testimonials-cms"
      className="grid grid-cols-1 gap-8 xl:grid-cols-12"
    >
      {/* Form */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#F4B41A]/15">
          <h2 className="font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
            {editingId
              ? t('Edit Testimonial', 'சாட்சியைத் திருத்து')
              : t('Add Testimonial', 'புதிய சாட்சி சேர்')}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 font-tamil text-xs font-semibold text-slate-500 hover:text-[#0B1E47] dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Cancel', 'ரத்து')}</span>
            </button>
          )}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="tm-author" className={labelClass}>
              {t("Person's Name *", 'பெயர் *')}
            </label>
            <input
              id="tm-author"
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. Bro. Samuel"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="tm-location" className={labelClass}>
              {t('Designation / Location / Branch', 'இடம் / கிளை / விவரம்')}
            </label>
            <input
              id="tm-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Chennai Sanctuary"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="tm-quote" className={labelClass}>
              {t('Testimonial Content / Feedback *', 'சாட்சி *')}
            </label>
            <textarea
              id="tm-quote"
              rows={4}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Share the testimony or praise report..."
              className={inputClass}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
            <p className={labelClass}>{t('Profile Image (Optional · JPG/PNG/WEBP)', 'சுயவிவரப் படம் (விருப்பம்)')}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePickImage}
              className="hidden"
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1D4E89] dark:border-[#F4B41A] dark:bg-[#10285A] dark:text-[#F4B41A]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{previewImg ? t('Replace Image', 'மாற்று') : t('Upload Image', 'பதிவேற்று')}</span>
              </button>
              {previewImg && (
                <button
                  type="button"
                  onClick={() => {
                    clearPendingImage();
                    setImageRemoved(true);
                    setExistingImageUrl('');
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Remove', 'நீக்கு')}</span>
                </button>
              )}
            </div>
            {previewImg && (
              <img
                src={previewImg}
                alt="Preview"
                className="mt-3 h-14 w-14 rounded-full border border-slate-200 object-cover"
              />
            )}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="tm-order" className={labelClass}>{t('Display Order', 'வரிசை')}</label>
            <input
              id="tm-order"
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
              className="w-20 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white"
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

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(true)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-5 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] hover:bg-[#E0A10C] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? t('Saving...', 'சேமிக்கிறது...')
                  : editingId
                    ? t('Update & Publish', 'புதுப்பி & வெளியிடு')
                    : t('Add & Publish', 'சேர் & வெளியிடு')}
              </span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 font-tamil text-xs font-semibold text-slate-700 hover:border-[#F4B41A] disabled:opacity-60"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Save Draft', 'வரைவு')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 xl:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
          <div>
            <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
              {t('Testimonials Management', 'சாட்சிகள் மேலாண்மை')}
            </p>
            <h2 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
              {t('All Testimonials', 'அனைத்து சாட்சிகள்')}
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
            {allItems.length} {t('Total', 'மொத்தம்')}
          </span>
        </div>

        <div className="mt-4 divide-y divide-amber-100 dark:divide-[#F4B41A]/15">
          {allItems.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
            >
              <div className="flex min-w-0 items-start gap-3">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.authorName}
                    className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5F7FA] text-[#1D4E89] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">
                      {item.authorName}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  {item.location && (
                    <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
                      {item.location}
                    </p>
                  )}
                  <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-200">
                    {item.quote}
                  </p>
                </div>
              </div>

              <div className="inline-flex shrink-0 items-center gap-1 self-end sm:self-start">
                <button
                  type="button"
                  disabled={busyId === item.id || idx === 0}
                  onClick={() => void handleMove(item.id, -1)}
                  aria-label="Move up"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id || idx === allItems.length - 1}
                  onClick={() => void handleMove(item.id, 1)}
                  aria-label="Move down"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleTogglePublished(item)}
                  aria-label={item.published ? 'Unpublish' : 'Publish'}
                  title={item.published ? t('Unpublish', 'மறை') : t('Publish', 'வெளியிடு')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#F4B41A]"
                >
                  {item.published ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  aria-label={`Edit testimony by ${item.authorName}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#F4B41A] hover:text-[#1D4E89]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(item)}
                  aria-label={`Delete testimony by ${item.authorName}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {t('Delete Testimonial?', 'சாட்சியை நீக்கவா?')}
            </h3>
            <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
              {t(
                `Are you sure you want to delete the testimonial by "${pendingDelete.authorName}"?`,
                `"${pendingDelete.authorName}" சாட்சியை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
              )}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700"
              >
                {t('Cancel', 'ரத்து')}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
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
