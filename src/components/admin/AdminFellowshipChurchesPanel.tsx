import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Monitor,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useChurchContent } from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  isSafeHttpUrl,
  type FeaturedBranchChurch,
} from '../../lib/fellowshipChurches';
import {
  cleanupOwnedSiteAssetIfUnreferenced,
  collectSiteSettingsUrls,
} from '../../services/storageCleanup';
import { uploadStorageImage } from '../../services/storageService';
import { FeaturedBranchCard } from '../FeaturedBranchCard';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white';

const labelClass =
  'block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200';

function createEmptyDraft(): FeaturedBranchChurch {
  return {
    id: '',
    name: '',
    description: '',
    imageUrl: '',
    imageAlt: '',
    fullAddress: '',
    street: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
    country: '',
    phone: '',
    email: '',
    pastorName: '',
    serviceTiming: '',
    googleMapsUrl: '',
    additionalInfo: '',
  };
}

export function AdminFellowshipChurchesPanel() {
  const { t } = useLanguage();
  const { fellowshipChurches, siteSettings, updateSiteSettings } = useChurchContent();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FeaturedBranchChurch>(createEmptyDraft);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [pendingDelete, setPendingDelete] = useState<FeaturedBranchChurch | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URL on unmount or replacement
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
    setSelectedId(null);
    setDraft(createEmptyDraft());
    setImageRemoved(false);
    setError('');
  };

  const handleSelectEdit = (church: FeaturedBranchChurch) => {
    clearPendingImage();
    setSelectedId(church.id);
    setDraft({
      id: church.id,
      name: church.name || '',
      description: church.description || '',
      imageUrl: church.imageUrl || '',
      imageAlt: church.imageAlt || '',
      fullAddress: church.fullAddress || '',
      street: church.street || '',
      city: church.city || '',
      district: church.district || '',
      state: church.state || '',
      pincode: church.pincode || '',
      country: church.country || '',
      phone: church.phone || '',
      email: church.email || '',
      pastorName: church.pastorName || '',
      serviceTiming: church.serviceTiming || '',
      googleMapsUrl: church.googleMapsUrl || '',
      additionalInfo: church.additionalInfo || '',
    });
    setImageRemoved(false);
    setError('');
    setSuccess('');
  };

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(
        t(
          'Please select a valid JPG, PNG, or WebP image file.',
          'சரியான JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.'
        )
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError(
        t(
          'Image size must be 5 MB or smaller.',
          'படத்தின் அளவு 5 MB அல்லது அதற்குள் இருக்க வேண்டும்.'
        )
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    clearPendingImage();
    const objectUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPendingPreviewUrl(objectUrl);
    setImageRemoved(false);
  };

  const handleRemoveImage = () => {
    clearPendingImage();
    setImageRemoved(true);
    setDraft((prev) => ({ ...prev, imageUrl: '' }));
  };

  const handlePublish = async () => {
    if (saving) return;
    setError('');
    setSuccess('');

    const cleanName = draft.name.trim();
    if (cleanName.length < 2) {
      setError(
        t(
          'Church Name is required (at least 2 characters).',
          'சபையின் பெயர் அவசியம் (குறைந்தது 2 எழுத்துகள்).'
        )
      );
      return;
    }

    const rawMaps = draft.googleMapsUrl?.trim();
    if (rawMaps && !isSafeHttpUrl(rawMaps)) {
      setError(
        t(
          'Please enter a valid Google Maps URL starting with https:// or http://',
          'https:// அல்லது http:// உடன் தொடங்கும் சரியான Google Maps இணைப்பை உள்ளிடவும்.'
        )
      );
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = imageRemoved ? undefined : draft.imageUrl?.trim() || undefined;

      if (pendingFile) {
        const uploaded = await uploadStorageImage('site-assets', pendingFile, {
          folder: 'fellowship-branches',
        });
        finalImageUrl = uploaded.publicUrl;
      }

      const cleanRecord: FeaturedBranchChurch = {
        id: selectedId || `fellowship-${Date.now()}`,
        name: cleanName,
        ...(draft.description?.trim() ? { description: draft.description.trim() } : {}),
        ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}),
        ...(draft.imageAlt?.trim()
          ? { imageAlt: draft.imageAlt.trim() }
          : finalImageUrl
            ? { imageAlt: cleanName }
            : {}),
        ...(draft.fullAddress?.trim() ? { fullAddress: draft.fullAddress.trim() } : {}),
        ...(draft.street?.trim() ? { street: draft.street.trim() } : {}),
        ...(draft.city?.trim() ? { city: draft.city.trim() } : {}),
        ...(draft.district?.trim() ? { district: draft.district.trim() } : {}),
        ...(draft.state?.trim() ? { state: draft.state.trim() } : {}),
        ...(draft.pincode?.trim() ? { pincode: draft.pincode.trim() } : {}),
        ...(draft.country?.trim() ? { country: draft.country.trim() } : {}),
        ...(draft.phone?.trim() ? { phone: draft.phone.trim() } : {}),
        ...(draft.email?.trim() ? { email: draft.email.trim() } : {}),
        ...(draft.pastorName?.trim() ? { pastorName: draft.pastorName.trim() } : {}),
        ...(draft.serviceTiming?.trim() ? { serviceTiming: draft.serviceTiming.trim() } : {}),
        ...(rawMaps ? { googleMapsUrl: rawMaps } : {}),
        ...(draft.additionalInfo?.trim() ? { additionalInfo: draft.additionalInfo.trim() } : {}),
        updatedAt: new Date().toISOString(),
      };

      const nextList = selectedId
        ? fellowshipChurches.map((item) => (item.id === selectedId ? cleanRecord : item))
        : [cleanRecord, ...fellowshipChurches];

      const previousImageUrl = selectedId
        ? fellowshipChurches.find((item) => item.id === selectedId)?.imageUrl
        : undefined;
      const nextFellowshipJson = JSON.stringify(nextList);
      await updateSiteSettings({
        fellowshipChurches: nextFellowshipJson,
      });

      if (previousImageUrl && previousImageUrl !== finalImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          fellowshipChurches: nextFellowshipJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', previousImageUrl, activeUrls);
      }

      clearPendingImage();
      setImageRemoved(false);
      setSelectedId(cleanRecord.id);
      setDraft({
        ...createEmptyDraft(),
        ...cleanRecord,
      });
      setSuccess(
        selectedId
          ? t(`Published updates for "${cleanRecord.name}".`, `"${cleanRecord.name}" வெளியிடப்பட்டது.`)
          : t(`Published new church "${cleanRecord.name}".`, `"${cleanRecord.name}" வெளியிடப்பட்டது.`)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not publish branch church changes.', 'மாற்றங்களை வெளியிட முடியவில்லை.')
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
      const nextList = fellowshipChurches.filter((item) => item.id !== pendingDelete.id);
      const nextFellowshipJson = JSON.stringify(nextList);
      await updateSiteSettings({
        fellowshipChurches: nextFellowshipJson,
      });
      if (removedImageUrl) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          fellowshipChurches: nextFellowshipJson,
        });
        void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedImageUrl, activeUrls);
      }
      if (selectedId === pendingDelete.id) {
        resetForm();
      }
      const deletedName = pendingDelete.name;
      setPendingDelete(null);
      setSuccess(
        t(`Deleted "${deletedName}" from Fellowship Network.`, `"${deletedName}" நீக்கப்பட்டது.`)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('Could not delete church.', 'சபையை நீக்க முடியவில்லை.')
      );
    } finally {
      setDeleting(false);
    }
  };

  const previewImageSrc = pendingPreviewUrl
    ? pendingPreviewUrl
    : imageRemoved
      ? null
      : draft.imageUrl?.trim() || null;

  const previewChurch: FeaturedBranchChurch = {
    ...draft,
    id: selectedId || 'preview',
    name: draft.name.trim() || t('Church Name Preview', 'சபை பெயர் முன்னோட்டம்'),
    imageUrl: previewImageSrc || undefined,
  };

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Fellowship Network', 'திருச்சபை கிளை அமைப்பு')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Branch Churches CMS', 'கிளைத் திருச்சபைகள் மேலாண்மை')}
          </h2>
          <p className="mt-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
            {t(
              'Manage featured branch church cards, large centered photos, full addresses, contact details, and Google Maps links. Changes stay in preview until you click Save / Publish.',
              'முக்கிய கிளை சபை அட்டைகள், படங்கள், முழு முகவரிகள், தொடர்பு விவரங்கள் மற்றும் Google Maps இணைப்புகளை நிர்வகிக்கவும்.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setSuccess('');
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#F4B41A] px-5 py-2 font-tamil text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('Add Church', 'சபை சேர்')}</span>
        </button>
      </div>

      {/* Existing Published Churches List */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-tamil text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-300">
            {t('Published Fellowship Churches', 'வெளியிடப்பட்ட கிளை சபைகள்')} ({fellowshipChurches.length})
          </h3>
        </div>
        {fellowshipChurches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center font-tamil text-xs text-slate-500 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-300">
            {t('No fellowship churches published yet. Use the form below to add one.', 'இன்னும் கிளை சபைகள் எதுவும் சேர்க்கப்படவில்லை.')}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fellowshipChurches.map((church) => {
              const isActive = selectedId === church.id;
              return (
                <div
                  key={church.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                    isActive
                      ? 'border-[#1D4E89] bg-[#1D4E89]/5 dark:border-[#F4B41A] dark:bg-[#F4B41A]/10'
                      : 'border-slate-200 bg-slate-50/70 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {church.imageUrl ? (
                      <img
                        src={church.imageUrl}
                        alt={church.name}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-400 dark:bg-[#10285A]">
                        <ImageIcon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">
                        {church.name}
                      </p>
                      {(church.city || church.state) && (
                        <p className="truncate font-tamil text-[11px] text-slate-500 dark:text-slate-300">
                          {[church.city, church.state].filter(Boolean).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSelectEdit(church)}
                      aria-label={`Edit ${church.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#F4B41A] hover:text-[#1D4E89] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-200"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setPendingDelete(church);
                      }}
                      aria-label={`Delete ${church.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-[#10285A] dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Editor + Live Preview Split */}
      <div className="grid grid-cols-1 gap-8 border-t border-slate-100 pt-6 xl:grid-cols-12 dark:border-[#F4B41A]/15">
        {/* Form */}
        <div className="space-y-5 xl:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {selectedId
                ? t('Edit Branch Church', 'கிளை சபையைத் திருத்து')
                : t('Add New Branch Church', 'புதிய கிளை சபை சேர்')}
            </h3>
            {selectedId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 font-tamil text-xs font-semibold text-slate-500 hover:text-[#0B1E47] dark:text-slate-300"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Cancel Edit', 'ரத்து')}</span>
              </button>
            )}
          </div>

          {/* A. Image Management */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
            <p className={labelClass}>{t('A. Church Image (JPG, PNG, WebP · max 5 MB)', 'A. சபை படம் (JPG, PNG, WebP · அதிகபட்சம் 5 MB)')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImagePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1D4E89] bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-[#1D4E89] transition-colors hover:bg-[#1D4E89]/5 dark:border-[#F4B41A] dark:bg-[#10285A] dark:text-[#F4B41A]"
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
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:bg-[#10285A] dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Remove Image', 'படத்தை நீக்கு')}</span>
                </button>
              )}
            </div>
            {pendingFile && (
              <p className="mt-2 font-tamil text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {t('Ready to upload on Publish:', 'வெளியிடத் தயாராக உள்ளது:')} {pendingFile.name}
              </p>
            )}
          </div>

          {/* B. Church Name & C. Description */}
          <div>
            <label htmlFor="fc-name" className={labelClass}>
              {t('B. Church Name *', 'B. சபையின் பெயர் *')}
            </label>
            <input
              id="fc-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Kooduvelichavadi"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="fc-desc" className={labelClass}>
              {t('C. Church Description', 'C. சபை விவரம்')}
            </label>
            <textarea
              id="fc-desc"
              rows={3}
              value={draft.description || ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Share worship details, fellowship history, or welcome message..."
              className={inputClass}
            />
          </div>

          {/* D. Address */}
          <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/60">
            <p className={labelClass}>{t('D. Church Address', 'D. சபை முகவரி')}</p>
            <div>
              <label htmlFor="fc-full-addr" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t('Full Address (overrides individual parts if provided)', 'முழு முகவரி')}
              </label>
              <textarea
                id="fc-full-addr"
                rows={2}
                value={draft.fullAddress || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, fullAddress: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="fc-street" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('Street / Area', 'தெரு / பகுதி')}
                </label>
                <input
                  id="fc-street"
                  type="text"
                  value={draft.street || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, street: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fc-city" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('City / Town', 'நகரம்')}
                </label>
                <input
                  id="fc-city"
                  type="text"
                  value={draft.city || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fc-district" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('District', 'மாவட்டம்')}
                </label>
                <input
                  id="fc-district"
                  type="text"
                  value={draft.district || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, district: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fc-state" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('State', 'மாநிலம்')}
                </label>
                <input
                  id="fc-state"
                  type="text"
                  value={draft.state || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, state: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fc-pincode" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('Pincode', 'அஞ்சல் குறியீடு')}
                </label>
                <input
                  id="fc-pincode"
                  type="text"
                  value={draft.pincode || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, pincode: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fc-country" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t('Country', 'நாடு')}
                </label>
                <input
                  id="fc-country"
                  type="text"
                  value={draft.country || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, country: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* E. Additional Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="fc-phone" className={labelClass}>
                {t('Contact Phone', 'தொலைபேசி எண்')}
              </label>
              <input
                id="fc-phone"
                type="text"
                value={draft.phone || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="fc-email" className={labelClass}>
                {t('Email Address', 'மின்னஞ்சல்')}
              </label>
              <input
                id="fc-email"
                type="email"
                value={draft.email || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="fc-pastor" className={labelClass}>
                {t('Pastor / Leader Name', 'போதகர் / தலைவர்')}
              </label>
              <input
                id="fc-pastor"
                type="text"
                value={draft.pastorName || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, pastorName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="fc-timing" className={labelClass}>
                {t('Worship Service Timing', 'ஆராதனை நேரம்')}
              </label>
              <input
                id="fc-timing"
                type="text"
                value={draft.serviceTiming || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, serviceTiming: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="fc-maps" className={labelClass}>
              {t('Google Maps Location URL', 'Google Maps இணைப்பு')}
            </label>
            <input
              id="fc-maps"
              type="url"
              value={draft.googleMapsUrl || ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, googleMapsUrl: e.target.value }))}
              placeholder="https://maps.google.com/..."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="fc-info" className={labelClass}>
              {t('Additional Information', 'கூடுதல் தகவல்')}
            </label>
            <textarea
              id="fc-info"
              rows={2}
              value={draft.additionalInfo || ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, additionalInfo: e.target.value }))}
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

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handlePublish()}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-6 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#F4B41A] dark:text-[#0B1E47] dark:hover:bg-[#E0A10C]"
            >
              <span>
                {saving
                  ? t('Publishing...', 'வெளியிடுகிறது...')
                  : selectedId
                    ? t('Save / Publish Changes', 'சேமி / வெளியிடு')
                    : t('Save / Publish Church', 'சேமி / வெளியிடு')}
              </span>
            </button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-4 xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#F4B41A]">
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>{t('Live Preview (Not Published Yet)', 'நேரடி முன்னோட்டம்')}</span>
            </div>
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47]">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-tamil text-[11px] font-semibold transition-colors ${
                  previewMode === 'desktop'
                    ? 'bg-[#1D4E89] text-white dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-tamil text-[11px] font-semibold transition-colors ${
                  previewMode === 'mobile'
                    ? 'bg-[#1D4E89] text-white dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 p-4 sm:p-6 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
            <div className={previewMode === 'mobile' ? 'mx-auto max-w-[360px]' : 'w-full'}>
              <FeaturedBranchCard
                church={previewChurch}
                previewImageUrl={previewImageSrc}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-fellowship-dialog-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3
              id="delete-fellowship-dialog-title"
              className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white"
            >
              {t('Delete Fellowship Church?', 'கிளை சபையை நீக்கவா?')}
            </h3>
            <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                `Are you sure you want to delete "${pendingDelete.name}"? It will be removed from the Fellowship Network → Branch Churches section.`,
                `"${pendingDelete.name}" சபையை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
              )}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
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
