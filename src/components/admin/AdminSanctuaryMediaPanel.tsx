import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Images,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useChurchContent,
  type ManagedPhotoItem,
} from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import type { ManagedBannerSlide } from '../../lib/managedMedia';
import {
  cleanupOwnedSiteAssetIfUnreferenced,
  collectSiteSettingsUrls,
} from '../../services/storageCleanup';
import { uploadStorageImage } from '../../services/storageService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white';

const labelClass =
  'block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200';

export function AdminSanctuaryMediaPanel() {
  const { t } = useLanguage();
  const {
    sanctuaryBanners,
    customPhotos,
    siteSettings,
    updateSiteSettings,
    addPhoto,
    editPhoto,
    deletePhoto,
  } = useChurchContent();

  const [subTab, setSubTab] = useState<'banners' | 'gallery'>('banners');

  // --- Banners state ---
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerTitleTa, setBannerTitleTa] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerAlt, setBannerAlt] = useState('');
  const [bannerCategory, setBannerCategory] = useState('Banner');
  const [bannerOrder, setBannerOrder] = useState<number>(sanctuaryBanners.length);
  const [bannerPublished, setBannerPublished] = useState(true);
  const [bannerExistingSrc, setBannerExistingSrc] = useState('');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bannerBusyId, setBannerBusyId] = useState<string | null>(null);
  const [bannerDeleteTarget, setBannerDeleteTarget] = useState<ManagedBannerSlide | null>(null);
  const [bannerDeleting, setBannerDeleting] = useState(false);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // --- Gallery state ---
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryCaptionTa, setGalleryCaptionTa] = useState('');
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryPreviewUrl, setGalleryPreviewUrl] = useState<string | null>(null);
  const [galleryExistingSrc, setGalleryExistingSrc] = useState('');
  const [gallerySaving, setGallerySaving] = useState(false);
  const [galleryDeleteTarget, setGalleryDeleteTarget] = useState<ManagedPhotoItem | null>(null);
  const [galleryDeleting, setGalleryDeleting] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    return () => {
      if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
      if (galleryPreviewUrl) URL.revokeObjectURL(galleryPreviewUrl);
    };
  }, [bannerPreviewUrl, galleryPreviewUrl]);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return t('Please upload a JPG, JPEG, PNG, or WEBP image.', 'சரியான JPG, PNG அல்லது WEBP படத்தைத் தேர்ந்தெடுக்கவும்.');
    }
    if (file.size > MAX_SIZE_BYTES) {
      return t('Image size must be 5 MB or smaller.', 'படத்தின் அளவு 5 MB அல்லது அதற்குள் இருக்க வேண்டும்.');
    }
    return null;
  };

  // --- Banner Handlers ---
  const resetBannerForm = () => {
    if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    setEditingBannerId(null);
    setBannerTitle('');
    setBannerTitleTa('');
    setBannerSubtitle('');
    setBannerAlt('');
    setBannerCategory('Banner');
    setBannerOrder(sanctuaryBanners.length);
    setBannerPublished(true);
    setBannerExistingSrc('');
    setBannerFile(null);
    setBannerPreviewUrl(null);
    if (bannerInputRef.current) bannerInputRef.current.value = '';
    setError('');
  };

  const handleEditBanner = (slide: ManagedBannerSlide) => {
    if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    setEditingBannerId(slide.id);
    setBannerTitle(slide.caption);
    setBannerTitleTa(slide.captionTa || '');
    setBannerSubtitle(slide.subtitle || '');
    setBannerAlt(slide.alt || '');
    setBannerCategory(slide.category || 'Banner');
    setBannerOrder(slide.displayOrder ?? 0);
    setBannerPublished(slide.published !== false);
    setBannerExistingSrc(slide.src);
    setBannerFile(null);
    setBannerPreviewUrl(null);
    setError('');
    setSuccess('');
  };

  const handlePickBannerFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file);
    if (err) {
      setError(err);
      e.target.value = '';
      return;
    }
    if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    setBannerFile(file);
    setBannerPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const persistBanners = async (nextList: ManagedBannerSlide[]) => {
    const normalized = [...nextList]
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((s, idx) => ({ ...s, displayOrder: idx }));
    const json = JSON.stringify(normalized);
    await updateSiteSettings({ sanctuaryBanners: json });
    return json;
  };

  const handleSaveBanner = async (overridePublished?: boolean) => {
    if (bannerSaving) return;
    setError('');
    setSuccess('');

    const currentSrc = bannerPreviewUrl ? 'pending' : bannerExistingSrc;
    if (!currentSrc) {
      setError(t('Please upload a banner image.', 'பேனர் படத்தைப் பதிவேற்றவும்.'));
      return;
    }
    if (bannerTitle.trim().length < 2) {
      setError(t('Please enter a banner title.', 'பேனர் தலைப்பை உள்ளிடவும்.'));
      return;
    }

    setBannerSaving(true);
    try {
      let finalSrc = bannerExistingSrc.trim();
      if (bannerFile) {
        const uploaded = await uploadStorageImage('site-assets', bannerFile, {
          folder: 'banners',
        });
        finalSrc = uploaded.publicUrl;
      }

      const prevSrc = editingBannerId
        ? sanctuaryBanners.find((s) => s.id === editingBannerId)?.src
        : undefined;

      const record: ManagedBannerSlide = {
        id: editingBannerId || `banner-${Date.now()}`,
        src: finalSrc,
        alt: bannerAlt.trim() || bannerTitle.trim(),
        caption: bannerTitle.trim(),
        captionTa: bannerTitleTa.trim() || bannerTitle.trim(),
        subtitle: bannerSubtitle.trim(),
        subtitleTa: bannerSubtitle.trim(),
        category: bannerCategory.trim() || 'Banner',
        published: overridePublished !== undefined ? overridePublished : bannerPublished,
        displayOrder: Number.isFinite(bannerOrder) ? bannerOrder : sanctuaryBanners.length,
      };

      const nextList = editingBannerId
        ? sanctuaryBanners.map((s) => (s.id === editingBannerId ? record : s))
        : [...sanctuaryBanners, record];

      const nextJson = await persistBanners(nextList);

      if (prevSrc && prevSrc !== finalSrc) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, { sanctuaryBanners: nextJson });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', prevSrc, activeUrls);
      }

      resetBannerForm();
      setSuccess(
        editingBannerId
          ? t(`Updated banner "${record.caption}".`, `"${record.caption}" பேனர் புதுப்பிக்கப்பட்டது.`)
          : t(`Added banner "${record.caption}".`, `"${record.caption}" பேனர் சேர்க்கப்பட்டது.`)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not save banner.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setBannerSaving(false);
    }
  };

  const handleToggleBannerPublished = async (slide: ManagedBannerSlide) => {
    setBannerBusyId(slide.id);
    setError('');
    try {
      await persistBanners(
        sanctuaryBanners.map((s) =>
          s.id === slide.id ? { ...s, published: !s.published } : s
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not update banner status.', 'மாற்ற முடியவில்லை.'));
    } finally {
      setBannerBusyId(null);
    }
  };

  const handleMoveBanner = async (id: string, dir: -1 | 1) => {
    const idx = sanctuaryBanners.findIndex((s) => s.id === id);
    const swapIdx = idx + dir;
    if (idx === -1 || swapIdx < 0 || swapIdx >= sanctuaryBanners.length) return;
    setBannerBusyId(id);
    setError('');
    try {
      const next = [...sanctuaryBanners];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      await persistBanners(next.map((s, i) => ({ ...s, displayOrder: i })));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not reorder banners.', 'வரிசைப்படுத்த முடியவில்லை.'));
    } finally {
      setBannerBusyId(null);
    }
  };

  const handleConfirmDeleteBanner = async () => {
    if (!bannerDeleteTarget || bannerDeleting) return;
    setBannerDeleting(true);
    setError('');
    try {
      const removedSrc = bannerDeleteTarget.src;
      const nextJson = await persistBanners(
        sanctuaryBanners.filter((s) => s.id !== bannerDeleteTarget.id)
      );
      if (removedSrc) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, { sanctuaryBanners: nextJson });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedSrc, activeUrls);
      }
      if (editingBannerId === bannerDeleteTarget.id) resetBannerForm();
      setBannerDeleteTarget(null);
      setSuccess(t('Banner image deleted.', 'பேனர் படம் நீக்கப்பட்டது.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete banner.', 'நீக்க முடியவில்லை.'));
    } finally {
      setBannerDeleting(false);
    }
  };

  // --- Gallery Handlers (isolated to gallery_photos table & gallery bucket) ---
  const resetGalleryForm = () => {
    if (galleryPreviewUrl) URL.revokeObjectURL(galleryPreviewUrl);
    setEditingGalleryId(null);
    setGalleryCaption('');
    setGalleryCaptionTa('');
    setGalleryFile(null);
    setGalleryPreviewUrl(null);
    setGalleryExistingSrc('');
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    setError('');
  };

  const handleEditGallery = (item: ManagedPhotoItem) => {
    if (galleryPreviewUrl) URL.revokeObjectURL(galleryPreviewUrl);
    setEditingGalleryId(item.id);
    setGalleryCaption(item.caption);
    setGalleryCaptionTa(item.captionTa || '');
    setGalleryExistingSrc(item.src);
    setGalleryFile(null);
    setGalleryPreviewUrl(null);
    setError('');
    setSuccess('');
  };

  const handlePickGalleryFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file);
    if (err) {
      setError(err);
      e.target.value = '';
      return;
    }
    if (galleryPreviewUrl) URL.revokeObjectURL(galleryPreviewUrl);
    setGalleryFile(file);
    setGalleryPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const handleSaveGallery = async () => {
    if (gallerySaving) return;
    setError('');
    setSuccess('');
    if (galleryCaption.trim().length < 2) {
      setError(t('Please enter a gallery caption/title.', 'புகைப்படத் தலைப்பை உள்ளிடவும்.'));
      return;
    }
    if (!editingGalleryId && !galleryFile) {
      setError(t('Please upload a gallery image.', 'புகைப்படத்தைப் பதிவேற்றவும்.'));
      return;
    }
    setGallerySaving(true);
    try {
      if (editingGalleryId) {
        await editPhoto(editingGalleryId, {
          caption: galleryCaption.trim(),
          captionTa: galleryCaptionTa.trim() || galleryCaption.trim(),
          ...(galleryFile ? { file: galleryFile } : {}),
        });
        setSuccess(t('Gallery photo updated.', 'கேலரி புகைப்படம் புதுப்பிக்கப்பட்டது.'));
      } else {
        await addPhoto({
          caption: galleryCaption.trim(),
          captionTa: galleryCaptionTa.trim() || undefined,
          file: galleryFile!,
        });
        setSuccess(t('Gallery photo uploaded.', 'கேலரி புகைப்படம் சேர்க்கப்பட்டது.'));
      }
      resetGalleryForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not save gallery photo.', 'சேமிக்க முடியவில்லை.'));
    } finally {
      setGallerySaving(false);
    }
  };

  const handleConfirmDeleteGallery = async () => {
    if (!galleryDeleteTarget || galleryDeleting) return;
    setGalleryDeleting(true);
    setError('');
    try {
      await deletePhoto(galleryDeleteTarget.id);
      if (editingGalleryId === galleryDeleteTarget.id) resetGalleryForm();
      setGalleryDeleteTarget(null);
      setSuccess(t('Gallery photo deleted.', 'கேலரி புகைப்படம் நீக்கப்பட்டது.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete gallery photo.', 'நீக்க முடியவில்லை.'));
    } finally {
      setGalleryDeleting(false);
    }
  };

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      {/* Header + Sub-Tab Switcher (keeps Carousel & Gallery strictly separated) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Media Management', 'ஊடக நிர்வாகம்')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Sanctuary Carousel & Gallery', 'முகப்பு பேனர் & கேலரி')}
          </h2>
        </div>

        <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47]">
          <button
            type="button"
            onClick={() => setSubTab('banners')}
            className={`rounded-full px-4 py-1.5 font-tamil text-xs font-bold transition-colors ${
              subTab === 'banners'
                ? 'bg-[#1D4E89] text-white dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t(`Scrolling Banners (${sanctuaryBanners.length})`, `பேனர்கள் (${sanctuaryBanners.length})`)}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gallery')}
            className={`rounded-full px-4 py-1.5 font-tamil text-xs font-bold transition-colors ${
              subTab === 'gallery'
                ? 'bg-[#1D4E89] text-white dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t(`Gallery Photos (${customPhotos.length})`, `கேலரி (${customPhotos.length})`)}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </p>
      )}

      {subTab === 'banners' ? (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Banner Form */}
          <div className="space-y-4 xl:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                {editingBannerId ? t('Edit Banner Image', 'பேனரைத் திருத்து') : t('Add Banner Image', 'புதிய பேனர் சேர்')}
              </h3>
              {editingBannerId && (
                <button type="button" onClick={resetBannerForm} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <X className="h-3.5 w-3.5" />
                  <span>{t('Cancel', 'ரத்து')}</span>
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
              <input ref={bannerInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePickBannerFile} className="hidden" />
              <button type="button" onClick={() => bannerInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89] bg-white px-4 py-1.5 text-xs font-semibold text-[#1D4E89] dark:border-[#F4B41A] dark:bg-[#10285A] dark:text-[#F4B41A]">
                <Upload className="h-3.5 w-3.5" />
                <span>{bannerPreviewUrl || bannerExistingSrc ? t('Replace Image', 'படத்தை மாற்று') : t('Upload Banner Image', 'படம் பதிவேற்று')}</span>
              </button>
              {(bannerPreviewUrl || bannerExistingSrc) && (
                <img src={bannerPreviewUrl || bannerExistingSrc} alt="Banner preview" className="mt-3 max-h-44 w-full rounded-xl object-cover" />
              )}
            </div>

            <div>
              <label className={labelClass}>{t('Image Title *', 'படத் தலைப்பு *')}</label>
              <input type="text" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Title (Tamil)', 'தலைப்பு (தமிழ்)')}</label>
              <input type="text" value={bannerTitleTa} onChange={(e) => setBannerTitleTa(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Description / Subtitle', 'விளக்கம்')}</label>
              <textarea rows={2} value={bannerSubtitle} onChange={(e) => setBannerSubtitle(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>{t('Alt Text', 'மாற்று உரை')}</label>
                <input type="text" value={bannerAlt} onChange={(e) => setBannerAlt(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('Category', 'வகை')}</label>
                <input type="text" value={bannerCategory} onChange={(e) => setBannerCategory(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" disabled={bannerSaving} onClick={() => void handleSaveBanner(true)} className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1D4E89] px-5 py-2 text-xs font-bold text-white hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#F4B41A] dark:text-[#0B1E47]">
                <Plus className="h-4 w-4" />
                <span>{bannerSaving ? t('Saving...', 'சேமிக்கிறது...') : editingBannerId ? t('Update & Publish', 'புதுப்பி & வெளியிடு') : t('Add & Publish', 'சேர் & வெளியிடு')}</span>
              </button>
              <button type="button" disabled={bannerSaving} onClick={() => void handleSaveBanner(false)} className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
                <EyeOff className="h-3.5 w-3.5" />
                <span>{t('Draft', 'வரைவு')}</span>
              </button>
            </div>
          </div>

          {/* Banner List */}
          <div className="divide-y divide-slate-100 xl:col-span-7 dark:divide-[#F4B41A]/15">
            {sanctuaryBanners.map((slide, idx) => (
              <div key={slide.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={slide.src} alt={slide.alt} className="h-14 w-24 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-[#F4B41A]/20" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">{slide.caption}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${slide.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                        {slide.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-300">{slide.subtitle || slide.category}</p>
                  </div>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1 self-end sm:self-center">
                  <button type="button" disabled={bannerBusyId === slide.id || idx === 0} onClick={() => void handleMoveBanner(slide.id, -1)} aria-label="Move up" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" disabled={bannerBusyId === slide.id || idx === sanctuaryBanners.length - 1} onClick={() => void handleMoveBanner(slide.id, 1)} aria-label="Move down" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" disabled={bannerBusyId === slide.id} onClick={() => void handleToggleBannerPublished(slide)} aria-label="Toggle visibility" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600">{slide.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
                  <button type="button" onClick={() => handleEditBanner(slide)} aria-label={`Edit ${slide.caption}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#F4B41A]"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setBannerDeleteTarget(slide)} aria-label={`Delete ${slide.caption}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Gallery Form */}
          <div className="space-y-4 xl:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                {editingGalleryId ? t('Edit Gallery Photo', 'கேலரி படத்தைத் திருத்து') : t('Add Gallery Photo', 'புதிய கேலரி படம்')}
              </h3>
              {editingGalleryId && (
                <button type="button" onClick={resetGalleryForm} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <X className="h-3.5 w-3.5" />
                  <span>{t('Cancel', 'ரத்து')}</span>
                </button>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
              <input ref={galleryInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePickGalleryFile} className="hidden" />
              <button type="button" onClick={() => galleryInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89] bg-white px-4 py-1.5 text-xs font-semibold text-[#1D4E89] dark:border-[#F4B41A] dark:bg-[#10285A] dark:text-[#F4B41A]">
                <Upload className="h-3.5 w-3.5" />
                <span>{galleryPreviewUrl || galleryExistingSrc ? t('Replace Photo', 'படத்தை மாற்று') : t('Upload Photo', 'பதிவேற்று')}</span>
              </button>
              {(galleryPreviewUrl || galleryExistingSrc) && (
                <img src={galleryPreviewUrl || galleryExistingSrc} alt="Gallery preview" className="mt-3 max-h-44 w-full rounded-xl object-contain" />
              )}
            </div>
            <div>
              <label className={labelClass}>{t('Caption / Title *', 'தலைப்பு *')}</label>
              <input type="text" value={galleryCaption} onChange={(e) => setGalleryCaption(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Caption (Tamil)', 'தலைப்பு (தமிழ்)')}</label>
              <input type="text" value={galleryCaptionTa} onChange={(e) => setGalleryCaptionTa(e.target.value)} className={inputClass} />
            </div>
            <button type="button" disabled={gallerySaving} onClick={() => void handleSaveGallery()} className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#F4B41A] px-5 py-2 text-xs font-bold text-[#0B1E47] hover:bg-[#E0A10C] disabled:opacity-60">
              <Plus className="h-4 w-4" />
              <span>{gallerySaving ? t('Saving...', 'சேமிக்கிறது...') : editingGalleryId ? t('Update Photo', 'புதுப்பி') : t('Upload Photo', 'பதிவேற்று')}</span>
            </button>
          </div>

          {/* Gallery List */}
          <div className="xl:col-span-7">
            {customPhotos.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
                <Images className="h-8 w-8 text-slate-400" />
                <p className="mt-2 font-tamil text-xs">{t('No gallery photos uploaded yet.', 'கேலரி படங்கள் இல்லை.')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {customPhotos.map((item) => (
                  <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
                    <img src={item.src} alt={item.caption} className="h-40 w-full rounded-xl object-cover" />
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <p className="truncate font-tamil text-xs font-bold text-[#0B1E47] dark:text-white">{item.caption}</p>
                      <div className="inline-flex shrink-0 gap-1">
                        <button type="button" onClick={() => handleEditGallery(item)} aria-label={`Edit ${item.caption}`} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600"><Pencil className="h-3 w-3" /></button>
                        <button type="button" onClick={() => setGalleryDeleteTarget(item)} aria-label={`Delete ${item.caption}`} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Dialogs */}
      {(bannerDeleteTarget || galleryDeleteTarget) && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {bannerDeleteTarget ? t('Delete Banner Image?', 'பேனர் படத்தை நீக்கவா?') : t('Delete Gallery Photo?', 'கேலரி படத்தை நீக்கவா?')}
            </h3>
            <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
              {bannerDeleteTarget
                ? t(`Are you sure you want to remove "${bannerDeleteTarget.caption}" from the Sanctuary Carousel?`, `"${bannerDeleteTarget.caption}" பேனரை நீக்கவா?`)
                : t(`Are you sure you want to delete "${galleryDeleteTarget?.caption}" from the Gallery?`, `"${galleryDeleteTarget?.caption}" படத்தை நீக்கவா?`)}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" disabled={bannerDeleting || galleryDeleting} onClick={() => { setBannerDeleteTarget(null); setGalleryDeleteTarget(null); }} className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700">{t('Cancel', 'ரத்து')}</button>
              <button type="button" disabled={bannerDeleting || galleryDeleting} onClick={() => void (bannerDeleteTarget ? handleConfirmDeleteBanner() : handleConfirmDeleteGallery())} className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60">
                {bannerDeleting || galleryDeleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
