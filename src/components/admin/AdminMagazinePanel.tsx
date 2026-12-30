import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useChurchContent } from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import type { AayuthathariMagazineItem } from '../../lib/aayuthathariMagazines';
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

export function AdminMagazinePanel() {
  const { t } = useLanguage();
  const { aayuthathariMagazines, siteSettings, updateSiteSettings } = useChurchContent();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AayuthathariMagazineItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const resetForm = () => {
    clearPendingFile();
    setEditingId(null);
    setTitle('');
    setDescription('');
    setExistingImageUrl('');
    setError('');
  };

  const handleStartEdit = (item: AayuthathariMagazineItem) => {
    clearPendingFile();
    setEditingId(item.id);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setExistingImageUrl(item.imageUrl || '');
    setError('');
    setSuccess('');
  };

  const handlePickImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        t(
          'Please select a valid JPG, JPEG, PNG, or WEBP image.',
          'சரியான JPG, JPEG, PNG அல்லது WEBP படத்தைத் தேர்ந்தெடுக்கவும்.'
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
  };

  const previewImageSrc = pendingPreviewUrl || existingImageUrl;

  const handleSave = async () => {
    if (saving) return;
    setError('');
    setSuccess('');

    if (!previewImageSrc) {
      setError(
        t(
          'Please upload a magazine image before saving.',
          'சேமிக்கும் முன் இதழ் படத்தைப் பதிவேற்றவும்.'
        )
      );
      return;
    }

    setSaving(true);
    try {
      let finalUrl = existingImageUrl.trim();
      if (pendingFile) {
        const uploaded = await uploadStorageImage('site-assets', pendingFile, {
          folder: 'aayuthathari',
        });
        finalUrl = uploaded.publicUrl;
      }

      const cleanItem: AayuthathariMagazineItem = {
        id: editingId || `mag-${Date.now()}`,
        title: title.trim() || 'Aayuthathari – Hebron Magazine',
        ...(description.trim() ? { description: description.trim() } : {}),
        imageUrl: finalUrl,
        createdAt: editingId
          ? aayuthathariMagazines.find((m) => m.id === editingId)?.createdAt || new Date().toISOString()
          : new Date().toISOString(),
      };

      const nextList = editingId
        ? aayuthathariMagazines.map((m) => (m.id === editingId ? cleanItem : m))
        : [cleanItem, ...aayuthathariMagazines];

      const previousImageUrl = editingId
        ? aayuthathariMagazines.find((m) => m.id === editingId)?.imageUrl
        : undefined;
      const nextMagJson = JSON.stringify(nextList);
      await updateSiteSettings({
        aayuthathariMagazines: nextMagJson,
      });

      if (previousImageUrl && previousImageUrl !== finalUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          aayuthathariMagazines: nextMagJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', previousImageUrl, activeUrls);
      }

      resetForm();
      setSuccess(
        editingId
          ? t('Updated magazine image successfully.', 'இதழ் படம் புதுப்பிக்கப்பட்டது.')
          : t('Uploaded new magazine image successfully.', 'புதிய இதழ் படம் சேர்க்கப்பட்டது.')
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not save magazine image.', 'இதழ் படத்தைச் சேமிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      const removedImageUrl = pendingDelete.imageUrl;
      const nextList = aayuthathariMagazines.filter((m) => m.id !== pendingDelete.id);
      const nextMagJson = JSON.stringify(nextList);
      await updateSiteSettings({
        aayuthathariMagazines: nextMagJson,
      });
      if (removedImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          aayuthathariMagazines: nextMagJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedImageUrl, activeUrls);
      }
      if (editingId === pendingDelete.id) {
        resetForm();
      }
      setPendingDelete(null);
      setSuccess(t('Deleted magazine image.', 'இதழ் படம் நீக்கப்பட்டது.'));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not delete magazine image.', 'இதழ் படத்தை நீக்க முடியவில்லை.')
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Books & Magazine', 'புத்தகங்கள் & இதழ்')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Aayuthathari Magazine Management', 'ஆயுததாரி இதழ் படங்கள் மேலாண்மை')}
          </h2>
          <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
            {t(
              'Upload, edit, replace, or delete Aayuthathari magazine cover and gallery images shown on the Books & Magazine page.',
              'புத்தகங்கள் & இதழ் பக்கத்தில் காட்டப்படும் ஆயுததாரி இதழ் அட்டைப்படங்களை நிர்வகிக்கவும்.'
            )}
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
          {aayuthathariMagazines.length} {t('Images', 'படங்கள்')}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Form */}
        <div className="space-y-4 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {editingId
                ? t('Edit Magazine Image', 'இதழ் படத்தைத் திருத்து')
                : t('Upload New Magazine Image', 'புதிய இதழ் படம் சேர்')}
            </h3>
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

          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
            <p className={labelClass}>
              {t('Magazine Image (JPG, JPEG, PNG, WEBP · max 5 MB)', 'இதழ் படம் (JPG, PNG, WEBP · அதிகபட்சம் 5 MB)')}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePickImage}
              className="hidden"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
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
            </div>
            {previewImageSrc ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
                <img
                  src={previewImageSrc}
                  alt={title || 'Magazine preview'}
                  className="mx-auto max-h-56 w-auto rounded-lg object-contain"
                />
              </div>
            ) : (
              <div className="mt-3 flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 text-slate-400">
                <ImageIcon className="h-7 w-7" aria-hidden="true" />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="mag-title" className={labelClass}>
              {t('Title', 'தலைப்பு')}
            </label>
            <input
              id="mag-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Aayuthathari – Vol. 01 Issue 02"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="mag-desc" className={labelClass}>
              {t('Description (Optional)', 'விளக்கம் (விருப்பம்)')}
            </label>
            <textarea
              id="mag-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Monthly edition highlights..."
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

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {saving
                ? t('Saving...', 'சேமிக்கிறது...')
                : editingId
                  ? t('Save Changes', 'மாற்றங்களைச் சேமி')
                  : t('Upload & Publish', 'பதிவேற்று & வெளியிடு')}
            </span>
          </button>
        </div>

        {/* Published Magazine Images Grid */}
        <div className="xl:col-span-7">
          {aayuthathariMagazines.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center font-tamil text-xs text-slate-500">
              {t('No magazine images uploaded yet.', 'இதழ் படங்கள் எதுவும் இல்லை.')}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {aayuthathariMagazines.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60"
                >
                  <div className="flex h-52 items-center justify-center overflow-hidden rounded-xl bg-white p-2 dark:bg-[#10285A]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  </div>
                  <div className="mt-3 flex flex-1 items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">
                        {idx === 0 && (
                          <span className="mr-1.5 rounded bg-[#1D4E89] px-1.5 py-0.5 text-[10px] font-bold text-white uppercase dark:bg-[#F4B41A] dark:text-[#0B1E47]">
                            Cover
                          </span>
                        )}
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="mt-0.5 line-clamp-2 font-tamil text-xs text-slate-500 dark:text-slate-300">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        aria-label={`Edit magazine ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#F4B41A] hover:text-[#1D4E89] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(item)}
                        aria-label={`Delete magazine ${item.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-[#10285A] dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
              {t('Delete Magazine Image?', 'இதழ் படத்தை நீக்கவா?')}
            </h3>
            <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
              {t(
                `Are you sure you want to delete "${pendingDelete.title}"?`,
                `"${pendingDelete.title}" படத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
              )}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 font-tamil text-xs font-semibold text-slate-700"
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
