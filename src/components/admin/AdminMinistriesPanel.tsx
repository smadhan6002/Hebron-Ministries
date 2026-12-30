import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import { useChurchContent } from '../../context/ChurchContentContext';
import { useLanguage } from '../../context/LanguageContext';
import type { MinistryCategory } from '../../data/churchData';
import {
  isValidMinistryUrl,
  type ManagedMinistryRecord,
  type MinistryExternalLink,
  type MinistryFrequency,
  type MinistryLinkType,
} from '../../lib/ministriesCatalog';
import {
  cleanupOwnedSiteAssetIfUnreferenced,
  collectSiteSettingsUrls,
} from '../../services/storageCleanup';
import { uploadStorageImage } from '../../services/storageService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const CATEGORIES: Array<Exclude<MinistryCategory, 'All'>> = [
  'Worship & Word',
  'Prayer Fellowships',
  'Generations & Youth',
  'Outreach & Literature',
];

const FREQUENCIES: MinistryFrequency[] = ['Daily', 'Weekly', 'Monthly', 'Custom'];
const LINK_TYPES: MinistryLinkType[] = [
  'YouTube Playlist',
  'YouTube Video',
  'Instagram',
  'Website',
  'Other',
];

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white';

const labelClass =
  'block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200';

function createEmptyDraft(displayOrder: number): ManagedMinistryRecord {
  return {
    id: '',
    name: '',
    nameTa: '',
    category: 'Prayer Fellowships',
    iconKey: 'sparkles',
    shortDescription: '',
    descriptionPlaceholder: '',
    descriptionPlaceholderTa: '',
    schedulePlaceholder: '',
    schedulePlaceholderTa: '',
    image: '',
    coverImage: '',
    dayOfWeek: '',
    frequency: 'Weekly',
    startTime: '',
    endTime: '',
    venue: '',
    links: [],
    published: true,
    displayOrder,
  };
}

export function AdminMinistriesPanel() {
  const { t } = useLanguage();
  const { ministries, siteSettings, updateSiteSettings } = useChurchContent();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ManagedMinistryRecord>(() =>
    createEmptyDraft(ministries.length)
  );

  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreviewUrl, setPosterPreviewUrl] = useState<string | null>(null);
  const [posterRemoved, setPosterRemoved] = useState(false);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverRemoved, setCoverRemoved] = useState(false);

  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkType, setNewLinkType] = useState<MinistryLinkType>('YouTube Playlist');
  const [newLinkButtonText, setNewLinkButtonText] = useState('YouTube');
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [pendingDelete, setPendingDelete] = useState<ManagedMinistryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const posterInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl);
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [posterPreviewUrl, coverPreviewUrl]);

  const clearPendingImages = () => {
    if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl);
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setPosterFile(null);
    setPosterPreviewUrl(null);
    setPosterRemoved(false);
    setCoverFile(null);
    setCoverPreviewUrl(null);
    setCoverRemoved(false);
    if (posterInputRef.current) posterInputRef.current.value = '';
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const resetForm = () => {
    clearPendingImages();
    setEditingId(null);
    setDraft(createEmptyDraft(ministries.length));
    setNewLinkTitle('');
    setNewLinkUrl('');
    setNewLinkType('YouTube Playlist');
    setNewLinkButtonText('YouTube');
    setEditingLinkId(null);
    setShowForm(false);
    setError('');
  };

  const handleOpenAdd = () => {
    clearPendingImages();
    setEditingId(null);
    setDraft(createEmptyDraft(ministries.length));
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (item: ManagedMinistryRecord) => {
    clearPendingImages();
    setEditingId(item.id);
    setDraft({
      ...item,
      links: item.links ? item.links.map((l) => ({ ...l })) : [],
    });
    setShowForm(true);
    setError('');
    setSuccess('');
    document
      .getElementById('admin-ministry-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const validateAndPickImage = (
    e: ChangeEvent<HTMLInputElement>,
    target: 'poster' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(t('Please select a JPG, JPEG, PNG, or WEBP image.', 'சரியான JPG, PNG அல்லது WEBP படத்தைத் தேர்ந்தெடுக்கவும்.'));
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError(t('Image size must be 5 MB or smaller.', 'படத்தின் அளவு 5 MB அல்லது அதற்குள் இருக்க வேண்டும்.'));
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    if (target === 'poster') {
      if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl);
      setPosterFile(file);
      setPosterPreviewUrl(url);
      setPosterRemoved(false);
    } else {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
      setCoverFile(file);
      setCoverPreviewUrl(url);
      setCoverRemoved(false);
    }
  };

  const handleAddOrUpdateLink = () => {
    setError('');
    if (!isValidMinistryUrl(newLinkUrl)) {
      setError(t('Please enter a valid URL starting with https:// or http://', 'சரியான https:// இணைப்பை உள்ளிடவும்.'));
      return;
    }
    const linkItem: MinistryExternalLink = {
      id: editingLinkId || `link-${Date.now()}`,
      title: newLinkTitle.trim() || newLinkButtonText.trim() || newLinkType,
      url: newLinkUrl.trim(),
      linkType: newLinkType,
      buttonText: newLinkButtonText.trim() || 'YouTube',
    };
    const nextLinks = editingLinkId
      ? (draft.links || []).map((l) => (l.id === editingLinkId ? linkItem : l))
      : [...(draft.links || []), linkItem];
    setDraft((prev) => ({ ...prev, links: nextLinks }));
    setEditingLinkId(null);
    setNewLinkTitle('');
    setNewLinkUrl('');
    setNewLinkType('YouTube Playlist');
    setNewLinkButtonText('YouTube');
  };

  const handleRemoveLink = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      links: (prev.links || []).filter((l) => l.id !== id),
    }));
  };

  const handleSave = async (overridePublished?: boolean) => {
    if (saving) return;
    setError('');
    setSuccess('');

    if (draft.name.trim().length < 2) {
      setError(t('Ministry Name (English) is required.', 'ஊழியத்தின் பெயர் அவசியம்.'));
      return;
    }

    setSaving(true);
    try {
      let finalPoster = posterRemoved ? undefined : draft.image?.trim() || undefined;
      let finalCover = coverRemoved ? undefined : draft.coverImage?.trim() || undefined;

      if (posterFile) {
        const uploaded = await uploadStorageImage('site-assets', posterFile, {
          folder: 'ministries/posters',
        });
        finalPoster = uploaded.publicUrl;
      }
      if (coverFile) {
        const uploaded = await uploadStorageImage('site-assets', coverFile, {
          folder: 'ministries/covers',
        });
        finalCover = uploaded.publicUrl;
      }

      const links = draft.links || [];
      const primaryYt = links.find(
        (l) => l.linkType === 'YouTube Playlist' || l.linkType === 'YouTube Video'
      );
      const primaryIg = links.find((l) => l.linkType === 'Instagram');

      const record: ManagedMinistryRecord = {
        ...draft,
        id: editingId || `ministry-${Date.now()}`,
        name: draft.name.trim(),
        nameTa: draft.nameTa.trim() || draft.name.trim(),
        descriptionPlaceholder: draft.descriptionPlaceholder.trim(),
        descriptionPlaceholderTa:
          draft.descriptionPlaceholderTa.trim() || draft.descriptionPlaceholder.trim(),
        ...(finalPoster ? { image: finalPoster } : { image: undefined }),
        ...(finalCover ? { coverImage: finalCover } : { coverImage: undefined }),
        youtubePlaylistUrl: primaryYt?.url,
        instagramUrl: primaryIg?.url,
        links,
        published: overridePublished !== undefined ? overridePublished : draft.published,
        displayOrder: Number.isFinite(draft.displayOrder) ? draft.displayOrder : ministries.length,
      };

      const nextList = editingId
        ? ministries.map((m) => (m.id === editingId ? record : m))
        : [...ministries, record];

      const sorted = [...nextList]
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .map((m, idx) => ({ ...m, displayOrder: idx }));

      const prevRecord = editingId ? ministries.find((m) => m.id === editingId) : undefined;
      const nextCatalogJson = JSON.stringify(sorted);
      await updateSiteSettings({
        ministriesCatalog: nextCatalogJson,
      });

      if (prevRecord) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          ministriesCatalog: nextCatalogJson,
        });
        if (prevRecord.image && prevRecord.image !== finalPoster) {
          void cleanupOwnedSiteAssetIfUnreferenced('site-assets', prevRecord.image, activeUrls);
        }
        if (prevRecord.coverImage && prevRecord.coverImage !== finalCover) {
          void cleanupOwnedSiteAssetIfUnreferenced('site-assets', prevRecord.coverImage, activeUrls);
        }
      }

      resetForm();
      setSuccess(
        editingId
          ? t(`Updated ministry "${record.name}".`, `"${record.name}" ஊழியம் புதுப்பிக்கப்பட்டது.`)
          : t(`Added ministry "${record.name}".`, `"${record.name}" ஊழியம் சேர்க்கப்பட்டது.`)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('Could not save ministry.', 'சேமிக்க முடியவில்லை.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    if (reordering) return;
    const idx = ministries.findIndex((m) => m.id === id);
    const swapIdx = idx + dir;
    if (idx === -1 || swapIdx < 0 || swapIdx >= ministries.length) return;
    setReordering(true);
    setError('');
    try {
      const next = [...ministries];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      const reindexed = next.map((m, i) => ({ ...m, displayOrder: i }));
      await updateSiteSettings({
        ministriesCatalog: JSON.stringify(reindexed),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not reorder ministries.', 'வரிசைப்படுத்த முடியவில்லை.'));
    } finally {
      setReordering(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setError('');
    try {
      const removedPoster = pendingDelete.image;
      const removedCover = pendingDelete.coverImage;
      const nextList = ministries
        .filter((m) => m.id !== pendingDelete.id)
        .map((m, i) => ({ ...m, displayOrder: i }));
      const nextCatalogJson = JSON.stringify(nextList);
      await updateSiteSettings({
        ministriesCatalog: nextCatalogJson,
      });
      if (removedPoster || removedCover) {
        const activeUrls = collectSiteSettingsUrls(siteSettings, {
          ministriesCatalog: nextCatalogJson,
        });
        if (removedPoster) {
          void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedPoster, activeUrls);
        }
        if (removedCover) {
          void cleanupOwnedSiteAssetIfUnreferenced('site-assets', removedCover, activeUrls);
        }
      }
      if (editingId === pendingDelete.id) resetForm();
      const deletedName = pendingDelete.name;
      setPendingDelete(null);
      setSuccess(t(`Deleted ministry "${deletedName}".`, `"${deletedName}" ஊழியம் நீக்கப்பட்டது.`));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete ministry.', 'நீக்க முடியவில்லை.'));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ministries.filter((m) => {
      if (statusFilter === 'published' && !m.published) return false;
      if (statusFilter === 'draft' && m.published) return false;
      if (!q) return true;
      return `${m.name} ${m.nameTa} ${m.category} ${m.descriptionPlaceholder}`.toLowerCase().includes(q);
    });
  }, [ministries, query, statusFilter]);

  const currentPosterPreview = posterPreviewUrl
    ? posterPreviewUrl
    : posterRemoved
      ? ''
      : draft.image || '';
  const currentCoverPreview = coverPreviewUrl
    ? coverPreviewUrl
    : coverRemoved
      ? ''
      : draft.coverImage || '';

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#F4B41A]/15">
        <div>
          <p className="font-tamil text-[11px] font-bold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#F4B41A]">
            {t('Dynamic Ministries CMS', 'ஊழியங்கள் மேலாண்மை')}
          </p>
          <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
            {t('Ministries Management', 'ஊழியங்கள் நிர்வாகம்')}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#F4B41A] px-5 py-2 font-tamil text-xs font-bold text-[#0B1E47] hover:bg-[#E0A10C]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('Add New Ministry', 'புதிய ஊழியம் சேர்')}</span>
        </button>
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

      {/* Add / Edit Form */}
      {showForm && (
        <div
          id="admin-ministry-form"
          className="space-y-5 rounded-2xl border border-[#1D4E89]/20 bg-slate-50/80 p-5 sm:p-6 dark:border-[#F4B41A]/30 dark:bg-[#0B1E47]/70"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#F4B41A]/20">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {editingId ? t('Edit Ministry', 'ஊழியத்தைத் திருத்து') : t('Add New Ministry', 'புதிய ஊழியம் சேர்')}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 font-tamil text-xs font-semibold text-slate-600 hover:text-[#0B1E47] dark:text-slate-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{t('Close', 'மூடு')}</span>
            </button>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>{t('Ministry Name (English) *', 'ஊழியப் பெயர் (ஆங்கிலம்) *')}</label>
              <input type="text" value={draft.name} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Ministry Name (Tamil)', 'ஊழியப் பெயர் (தமிழ்)')}</label>
              <input type="text" value={draft.nameTa} onChange={(e) => setDraft((p) => ({ ...p, nameTa: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Category', 'வகை')}</label>
              <select value={draft.category} onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value as Exclude<MinistryCategory, 'All'> }))} className={inputClass}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>{t('Short Description (English)', 'சுருக்கமான விவரம்')}</label>
            <input type="text" value={draft.shortDescription || ''} onChange={(e) => setDraft((p) => ({ ...p, shortDescription: e.target.value }))} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{t('Description (English)', 'விவரம் (ஆங்கிலம்)')}</label>
              <textarea rows={3} value={draft.descriptionPlaceholder} onChange={(e) => setDraft((p) => ({ ...p, descriptionPlaceholder: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Description (Tamil)', 'விவரம் (தமிழ்)')}</label>
              <textarea rows={3} value={draft.descriptionPlaceholderTa} onChange={(e) => setDraft((p) => ({ ...p, descriptionPlaceholderTa: e.target.value }))} className={inputClass} />
            </div>
          </div>

          {/* Image Management */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
              <p className={labelClass}>{t('Ministry Poster Image (JPG/PNG/WEBP, max 5 MB)', 'ஊழிய சுவரொட்டி படம்')}</p>
              <input ref={posterInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => validateAndPickImage(e, 'poster')} className="hidden" />
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button type="button" onClick={() => posterInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89] px-3.5 py-1.5 text-xs font-semibold text-[#1D4E89] dark:border-[#F4B41A] dark:text-[#F4B41A]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentPosterPreview ? t('Change Image', 'படத்தை மாற்று') : t('Upload Poster', 'பதிவேற்று')}</span>
                </button>
                {currentPosterPreview && (
                  <button type="button" onClick={() => { if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl); setPosterFile(null); setPosterPreviewUrl(null); setPosterRemoved(true); }} className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Remove Image', 'நீக்கு')}</span>
                  </button>
                )}
              </div>
              {currentPosterPreview && (
                <img src={currentPosterPreview} alt="Poster preview" className="mt-3 max-h-40 w-full rounded-lg object-contain" />
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
              <p className={labelClass}>{t('Cover Image (Optional)', 'அட்டைப் படம் (விருப்பம்)')}</p>
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => validateAndPickImage(e, 'cover')} className="hidden" />
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button type="button" onClick={() => coverInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89] px-3.5 py-1.5 text-xs font-semibold text-[#1D4E89] dark:border-[#F4B41A] dark:text-[#F4B41A]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentCoverPreview ? t('Change Cover', 'மாற்று') : t('Upload Cover', 'பதிவேற்று')}</span>
                </button>
                {currentCoverPreview && (
                  <button type="button" onClick={() => { if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl); setCoverFile(null); setCoverPreviewUrl(null); setCoverRemoved(true); }} className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Remove', 'நீக்கு')}</span>
                  </button>
                )}
              </div>
              {currentCoverPreview && (
                <img src={currentCoverPreview} alt="Cover preview" className="mt-3 max-h-40 w-full rounded-lg object-contain" />
              )}
            </div>
          </div>

          {/* Timing Management */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelClass}>{t('Day of Week', 'கிழமை')}</label>
              <input type="text" value={draft.dayOfWeek || ''} onChange={(e) => setDraft((p) => ({ ...p, dayOfWeek: e.target.value }))} placeholder="Sunday" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Frequency', 'நிகழ்வு')}</label>
              <select value={draft.frequency || 'Weekly'} onChange={(e) => setDraft((p) => ({ ...p, frequency: e.target.value as MinistryFrequency }))} className={inputClass}>
                {FREQUENCIES.map((f) => (<option key={f} value={f}>{f}</option>))}
              </select>
            </div>
            <div>
              <label className={labelClass}>{t('Start Time', 'தொடக்க நேரம்')}</label>
              <input type="text" value={draft.startTime || ''} onChange={(e) => setDraft((p) => ({ ...p, startTime: e.target.value }))} placeholder="6:00 PM" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('End Time', 'முடிவு நேரம்')}</label>
              <input type="text" value={draft.endTime || ''} onChange={(e) => setDraft((p) => ({ ...p, endTime: e.target.value }))} placeholder="8:00 PM" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{t('Schedule / Additional Timing Info', 'ஆராதனை நேரம்')}</label>
              <input type="text" value={draft.schedulePlaceholder || ''} onChange={(e) => setDraft((p) => ({ ...p, schedulePlaceholder: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('Venue / Location (Optional)', 'இடம் (விருப்பம்)')}</label>
              <input type="text" value={draft.venue || ''} onChange={(e) => setDraft((p) => ({ ...p, venue: e.target.value }))} className={inputClass} />
            </div>
          </div>

          {/* YouTube & External Links */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <p className="inline-flex items-center gap-1.5 font-tamil text-xs font-bold text-[#0B1E47] dark:text-white">
              <Youtube className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span>{t('YouTube & External Links', 'YouTube & வெளிப்புற இணைப்புகள்')}</span>
            </p>
            {(draft.links || []).length > 0 && (
              <div className="space-y-2">
                {(draft.links || []).map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-[#1D4E89] dark:text-[#F4B41A]">{l.buttonText}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{l.linkType}</span>
                      <p className="truncate font-mono text-[11px] text-slate-500">{l.url}</p>
                    </div>
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => { setEditingLinkId(l.id); setNewLinkTitle(l.title); setNewLinkUrl(l.url); setNewLinkType(l.linkType); setNewLinkButtonText(l.buttonText); }} className="rounded p-1 text-slate-600 hover:bg-slate-200"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => handleRemoveLink(l.id)} className="rounded p-1 text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input type="text" placeholder="Link Title" value={newLinkTitle} onChange={(e) => setNewLinkTitle(e.target.value)} className={inputClass} />
              <input type="url" placeholder="https://youtube.com/playlist?..." value={newLinkUrl} onChange={(e) => setNewLinkUrl(e.target.value)} className={inputClass} />
              <select value={newLinkType} onChange={(e) => setNewLinkType(e.target.value as MinistryLinkType)} className={inputClass}>
                {LINK_TYPES.map((lt) => (<option key={lt} value={lt}>{lt}</option>))}
              </select>
              <div className="flex gap-2">
                <input type="text" placeholder="Button Name" value={newLinkButtonText} onChange={(e) => setNewLinkButtonText(e.target.value)} className={inputClass} />
                <button type="button" onClick={handleAddOrUpdateLink} className="mt-1 shrink-0 rounded-xl bg-[#1D4E89] px-3 text-xs font-bold text-white hover:bg-[#10234F] dark:bg-[#F4B41A] dark:text-[#0B1E47]">
                  {editingLinkId ? t('Update', 'மாற்று') : t('Add', 'சேர்')}
                </button>
              </div>
            </div>
          </div>

          {/* Save / Draft Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <label className={labelClass}>{t('Display Order', 'வரிசை')}</label>
              <input type="number" min={0} value={draft.displayOrder} onChange={(e) => setDraft((p) => ({ ...p, displayOrder: Number(e.target.value) || 0 }))} className="w-20 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-white" />
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" disabled={saving} onClick={() => void handleSave(false)} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2 font-tamil text-xs font-bold text-slate-700 hover:border-[#F4B41A] disabled:opacity-60">
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('Save as Draft', 'வரைவாகச் சேமி')}</span>
              </button>
              <button type="button" disabled={saving} onClick={() => void handleSave(true)} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1D4E89] px-6 py-2 font-tamil text-xs font-bold text-white hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#F4B41A] dark:text-[#0B1E47]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{saving ? t('Saving...', 'சேமிக்கிறது...') : t('Publish Ministry', 'வெளியிடு')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search ministries...', 'ஊழியங்களைத் தேடு...')} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs outline-none focus:border-[#1D4E89] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-white" />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button key={st} type="button" onClick={() => setStatusFilter(st)} className={`rounded-full px-3.5 py-1.5 font-tamil text-xs font-semibold capitalize ${statusFilter === st ? 'bg-[#1D4E89] text-white dark:bg-[#F4B41A] dark:text-[#0B1E47]' : 'bg-slate-100 text-slate-600 dark:bg-[#0B1E47] dark:text-slate-300'}`}>
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Ministries List */}
      <div className="divide-y divide-slate-100 dark:divide-[#F4B41A]/15">
        {filtered.map((item, idx) => {
          const ytCount = (item.links || []).filter((l) => l.linkType.startsWith('YouTube')).length + (item.youtubePlaylistUrl && !(item.links || []).length ? 1 : 0);
          return (
            <div key={item.id} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-[#F4B41A]/20" />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-[#0B1E47]">
                    <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-tamil text-sm font-bold text-[#0B1E47] dark:text-white">{item.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${item.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                    {ytCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        <Link2 className="h-3 w-3" aria-hidden="true" />
                        <span>{ytCount} YT</span>
                      </span>
                    )}
                  </div>
                  <p className="truncate font-tamil text-xs text-slate-500 dark:text-slate-300">{item.shortDescription || item.descriptionPlaceholder}</p>
                  {item.schedulePlaceholder && (
                    <p className="truncate font-tamil text-[11px] text-[#1D4E89] dark:text-[#F4B41A]">{item.schedulePlaceholder}</p>
                  )}
                </div>
              </div>
              <div className="inline-flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                <button type="button" disabled={reordering || idx === 0} onClick={() => void handleMove(item.id, -1)} aria-label="Move up" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={reordering || idx === filtered.length - 1} onClick={() => void handleMove(item.id, 1)} aria-label="Move down" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => handleOpenEdit(item)} aria-label={`Edit ${item.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#F4B41A] hover:text-[#1D4E89]"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setPendingDelete(item)} aria-label={`Delete ${item.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]">
            <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">{t('Delete Ministry?', 'ஊழியத்தை நீக்கவா?')}</h3>
            <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
              {t(`Are you sure you want to delete "${pendingDelete.name}"?`, `"${pendingDelete.nameTa}" ஊழியத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`)}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" disabled={deleting} onClick={() => setPendingDelete(null)} className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700">{t('Cancel', 'ரத்து')}</button>
              <button type="button" disabled={deleting} onClick={() => void handleConfirmDelete()} className="rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60">{deleting ? t('Deleting...', 'நீக்குகிறது...') : t('Confirm Delete', 'நீக்குதலை உறுதிப்படுத்து')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
