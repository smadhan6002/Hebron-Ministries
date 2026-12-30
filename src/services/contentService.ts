import type {
  AddBranchInput,
  AddEventInput,
  AddSermonInput,
  AddTestimonyInput,
  ManagedBranchItem,
  ManagedEventItem,
  ManagedPhotoItem,
  ManagedPromiseItem,
  ManagedSermonItem,
  ManagedSongItem,
  ManagedTestimonyItem,
  PromiseQuoteInput,
  SiteSettings,
} from '../context/ChurchContentContext';
import type { Json, Tables, TablesInsert, TablesUpdate } from '../lib/database.types';
import { isValidSafeImageSrc, parseYouTubeLink } from '../lib/mediaUtils';
import { SupabaseServiceError, supabase, toServiceError } from '../lib/supabase';
import { requireVerifiedAdminSession } from './authService';
import {
  deleteStorageImage,
  extractStorageObjectFromUrl,
  uploadStorageDataUrl,
  uploadStorageImage,
  type StorageBucket,
} from './storageService';

export interface CreateSongInput {
  title: string;
  titleTa?: string;
  url: string;
}

export interface UpdateSongInput {
  title?: string;
  titleTa?: string;
  url?: string;
}

export interface CreateGalleryPhotoInput {
  caption: string;
  captionTa?: string;
  subtitle?: string;
  subtitleTa?: string;
  alt?: string;
  file?: File;
  imageDataUrl?: string;
  imageUrl?: string;
}

export interface UpdateGalleryPhotoInput {
  caption?: string;
  captionTa?: string;
  subtitle?: string;
  subtitleTa?: string;
  alt?: string;
  file?: File;
  imageDataUrl?: string;
  imageUrl?: string;
}

export interface PromiseServiceInput extends PromiseQuoteInput {
  file?: File;
}

export interface UpdateSermonInput {
  title?: string;
  titleTa?: string;
  speaker?: string;
  speakerTa?: string;
  label?: string;
  labelTa?: string;
  dateLabel?: string;
  dateLabelTa?: string;
  url?: string;
}

export interface UpdateTestimonyInput {
  authorName?: string;
  location?: string;
  quote?: string;
}

export interface UpdateEventInput {
  title?: string;
  date?: string | null;
  time?: string;
  location?: string;
  description?: string;
}

export interface UpdateBranchInput {
  name?: string;
  nameTa?: string;
  address?: string;
  addressTa?: string;
  city?: string;
  cityTa?: string;
  phone?: string;
  timing?: string;
  timingTa?: string;
}

export interface SiteSettingsUploadOptions {
  replace?: boolean;
  imageFiles?: Partial<
    Record<
      | 'churchLogoImage'
      | 'pastorPortraitImage'
      | 'familyPhotoImage'
      | 'hlcImage'
      | 'magazineCoverImage',
      File
    >
  >;
}

export interface PublicChurchContentBundle {
  songs: ManagedSongItem[];
  photos: ManagedPhotoItem[];
  promises: ManagedPromiseItem[];
  sermons: ManagedSermonItem[];
  testimonies: ManagedTestimonyItem[];
  events: ManagedEventItem[];
  branches: ManagedBranchItem[];
  settings: SiteSettings;
}

const SITE_SETTINGS_RECORD_KEY = 'general';

const SITE_IMAGE_SETTING_KEYS = [
  'churchLogoImage',
  'pastorPortraitImage',
  'familyPhotoImage',
  'hlcImage',
  'magazineCoverImage',
] as const;

type SongRow = Tables<'songs'>;
type GalleryPhotoRow = Tables<'gallery_photos'>;
type DailyPromiseRow = Tables<'daily_promises'>;
type SermonRow = Tables<'sermons'>;
type TestimonyRow = Tables<'testimonies'>;
type EventRow = Tables<'events'>;
type BranchRow = Tables<'branches'>;

function mapSongRow(row: SongRow): ManagedSongItem {
  return {
    id: row.id,
    title: row.title,
    titleTa: row.title_ta || row.title,
    youtubeId: row.youtube_id,
    url: row.url,
    isCustom: true,
    createdAt: row.created_at,
  };
}

function mapGalleryPhotoRow(row: GalleryPhotoRow): ManagedPhotoItem {
  return {
    id: row.id,
    src: row.src,
    alt: row.alt || row.caption,
    caption: row.caption,
    captionTa: row.caption_ta || row.caption,
    subtitle: row.subtitle || 'Hebron Castle Church · Chennai',
    subtitleTa: row.subtitle_ta || row.subtitle || 'Hebron Castle Church · சென்னை',
    isCustom: true,
    createdAt: row.created_at,
  };
}

function mapDailyPromiseRow(row: DailyPromiseRow): ManagedPromiseItem {
  const reference = row.reference || 'Daily Promise Word';
  const focus = row.focus || 'Daily Promise Word';
  const reflection =
    row.reflection ||
    'Stand firmly on God’s faithful promise for your family and sanctuary fellowship today.';

  return {
    id: row.id,
    ...(row.image_src ? { imageSrc: row.image_src } : {}),
    reference,
    referenceTa: row.reference_ta || reference,
    verse: row.verse || '',
    verseTa: row.verse_ta || row.verse || '',
    focus,
    focusTa: row.focus_ta || focus,
    reflection,
    reflectionTa: row.reflection_ta || reflection,
    isCustom: true,
    createdAt: row.created_at,
  };
}

function mapSermonRow(row: SermonRow): ManagedSermonItem {
  const title = row.title_placeholder || 'Sermon Broadcast';
  const speaker = row.speaker_placeholder || 'Bishop Rev. Dr. K. B. Edison';
  const label = row.label || 'Sermon Broadcast';
  const dateLabel = row.date_placeholder || 'Hebron Castle Church';

  return {
    id: row.id,
    youtubeId: row.youtube_id,
    url: row.url,
    label,
    labelTa: row.label_ta || label,
    titlePlaceholder: title,
    titlePlaceholderTa: row.title_placeholder_ta || title,
    speakerPlaceholder: speaker,
    speakerPlaceholderTa: row.speaker_placeholder_ta || speaker,
    datePlaceholder: dateLabel,
    datePlaceholderTa: row.date_placeholder_ta || dateLabel,
    isCustom: true,
    createdAt: row.created_at,
  };
}

function mapTestimonyRow(row: TestimonyRow): ManagedTestimonyItem {
  return {
    id: row.id,
    authorName: row.author_name,
    location: row.location || 'Chennai Congregation',
    quote: row.quote,
    isCustom: true,
    createdAt: row.created_at,
  };
}

function mapEventRow(row: EventRow): ManagedEventItem {
  return {
    id: row.id,
    title: row.title,
    date: row.event_date || '',
    time: row.event_time || '',
    location: row.location || 'Hebron Castle Church Sanctuary',
    description: row.description || '',
    isCustom: true,
    createdAt: row.created_at,
  };
}

function stripRedundantBranchPrefix(raw: string): string {
  return raw
    .trim()
    .replace(/^(hebron\s+church|எபிரோன்\s+(?:சபை|தேவாலயம்))\s*(?:[—–\-:|]+)\s*/i, '')
    .trim();
}

function mapBranchRow(row: BranchRow): ManagedBranchItem {
  const cleanName = stripRedundantBranchPrefix(row.name);
  const cleanNameTa = stripRedundantBranchPrefix(row.name_ta || row.name);
  return {
    id: row.id,
    name: cleanName || row.name,
    nameTa: cleanNameTa || cleanName || row.name,
    address: row.address || '',
    addressTa: row.address_ta || row.address || '',
    city: (row.city || '').trim(),
    cityTa: (row.city_ta || row.city || '').trim(),
    ...(row.phone ? { phone: row.phone } : {}),
    ...(row.service_timing_placeholder
      ? {
          serviceTimingPlaceholder: row.service_timing_placeholder,
          serviceTimingPlaceholderTa:
            row.service_timing_placeholder_ta || row.service_timing_placeholder,
        }
      : {}),
    isCustom: true,
    createdAt: row.created_at,
  };
}

async function resolveImageInput(
  bucket: StorageBucket,
  input: { file?: File; imageDataUrl?: string; imageUrl?: string },
  folder?: string
): Promise<string | undefined> {
  if (input.file) {
    const uploaded = await uploadStorageImage(bucket, input.file, { folder });
    return uploaded.publicUrl;
  }

  const dataUrl = input.imageDataUrl?.trim();
  if (dataUrl) {
    const uploaded = await uploadStorageDataUrl(bucket, dataUrl, { folder });
    return uploaded.publicUrl;
  }

  const rawUrl = input.imageUrl?.trim();
  if (rawUrl) {
    if (!isValidSafeImageSrc(rawUrl)) {
      throw new SupabaseServiceError(
        'Please provide a valid http(s) image URL or /assets/... path.',
        { status: 400 }
      );
    }
    return rawUrl;
  }

  return undefined;
}

async function cleanupOwnedStorageAsset(
  expectedBucket: StorageBucket,
  imageUrl?: string | null
): Promise<void> {
  if (!imageUrl) return;
  const ref = extractStorageObjectFromUrl(imageUrl);
  if (!ref || ref.bucket !== expectedBucket) return;
  try {
    await deleteStorageImage(expectedBucket, ref.path);
  } catch {
    // Best-effort cleanup after DB mutation succeeds
  }
}

function normalizeIsoDateForDb(rawDate: string): string {
  const trimmed = rawDate.trim();
  if (!trimmed) {
    throw new SupabaseServiceError('Please enter the event date.', { status: 400 });
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new SupabaseServiceError(
      'Please enter a valid event date (YYYY-MM-DD or readable date such as Dec 25, 2026).',
      { status: 400 }
    );
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// ============================================================================
// Songs (public.songs)
// ============================================================================

export async function fetchSongs(): Promise<ManagedSongItem[]> {
  const { data, error } = await supabase
    .from('songs')
    .select('id, title, title_ta, youtube_id, url, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch worship songs.');
  }

  return (data ?? []).map(mapSongRow);
}

export async function createSong(input: CreateSongInput): Promise<ManagedSongItem> {
  await requireVerifiedAdminSession();

  const title = input.title.trim();
  if (title.length < 2 || title.length > 140) {
    throw new SupabaseServiceError('Song name must be between 2 and 140 characters.', {
      status: 400,
    });
  }

  const titleTa = input.titleTa?.trim() ?? '';
  if (titleTa.length > 140) {
    throw new SupabaseServiceError('Tamil song name must not exceed 140 characters.', {
      status: 400,
    });
  }

  const parsedYt = parseYouTubeLink(input.url);
  if (!parsedYt) {
    throw new SupabaseServiceError(
      'Please enter a valid YouTube song link (youtube.com or youtu.be).',
      { status: 400 }
    );
  }

  const row: TablesInsert<'songs'> = {
    title,
    title_ta: titleTa || title,
    youtube_id: parsedYt.youtubeId,
    url: parsedYt.normalizedUrl,
  };

  const { data, error } = await supabase
    .from('songs')
    .insert(row)
    .select('id, title, title_ta, youtube_id, url, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to add worship song.');
  }

  return mapSongRow(data);
}

export async function updateSong(
  id: string,
  input: UpdateSongInput
): Promise<ManagedSongItem> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'songs'> = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 2 || title.length > 140) {
      throw new SupabaseServiceError('Song name must be between 2 and 140 characters.', {
        status: 400,
      });
    }
    patch.title = title;
  }
  if (input.titleTa !== undefined) {
    const titleTa = input.titleTa.trim();
    if (titleTa.length > 140) {
      throw new SupabaseServiceError('Tamil song name must not exceed 140 characters.', {
        status: 400,
      });
    }
    patch.title_ta = titleTa || null;
  }
  if (input.url !== undefined) {
    const parsedYt = parseYouTubeLink(input.url);
    if (!parsedYt) {
      throw new SupabaseServiceError(
        'Please enter a valid YouTube song link (youtube.com or youtu.be).',
        { status: 400 }
      );
    }
    patch.youtube_id = parsedYt.youtubeId;
    patch.url = parsedYt.normalizedUrl;
  }

  const { data, error } = await supabase
    .from('songs')
    .update(patch)
    .eq('id', id)
    .select('id, title, title_ta, youtube_id, url, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update worship song.');
  }

  return mapSongRow(data);
}

export async function deleteSong(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('songs').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete worship song.');
  }
}

// ============================================================================
// Gallery Photos (public.gallery_photos + Storage bucket "gallery")
// ============================================================================

export async function fetchGalleryPhotos(): Promise<ManagedPhotoItem[]> {
  const { data, error } = await supabase
    .from('gallery_photos')
    .select('id, src, alt, caption, caption_ta, subtitle, subtitle_ta, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch sanctuary gallery photos.');
  }

  return (data ?? []).map(mapGalleryPhotoRow);
}

export async function createGalleryPhoto(
  input: CreateGalleryPhotoInput
): Promise<ManagedPhotoItem> {
  await requireVerifiedAdminSession();

  const caption = input.caption.trim();
  if (caption.length < 2 || caption.length > 140) {
    throw new SupabaseServiceError('Photo title must be between 2 and 140 characters.', {
      status: 400,
    });
  }

  const subtitle = input.subtitle?.trim() ?? '';
  const alt = input.alt?.trim() ?? '';
  if (subtitle.length > 140 || alt.length > 200) {
    throw new SupabaseServiceError('Subtitle or alt text exceeds length limits.', {
      status: 400,
    });
  }

  const src = await resolveImageInput('gallery', input);
  if (!src) {
    throw new SupabaseServiceError('Please upload a photo or provide an image URL.', {
      status: 400,
    });
  }

  const row: TablesInsert<'gallery_photos'> = {
    src,
    alt: alt || caption,
    caption,
    caption_ta: input.captionTa?.trim() || caption,
    subtitle: subtitle || 'Hebron Castle Church · Chennai',
    subtitle_ta: input.subtitleTa?.trim() || subtitle || 'Hebron Castle Church · சென்னை',
  };

  const { data, error } = await supabase
    .from('gallery_photos')
    .insert(row)
    .select('id, src, alt, caption, caption_ta, subtitle, subtitle_ta, created_at')
    .single();

  if (error || !data) {
    await cleanupOwnedStorageAsset('gallery', src);
    throw toServiceError(error, 'Failed to save gallery photo.');
  }

  return mapGalleryPhotoRow(data);
}

export async function updateGalleryPhoto(
  id: string,
  input: UpdateGalleryPhotoInput
): Promise<ManagedPhotoItem> {
  await requireVerifiedAdminSession();

  const { data: existing, error: fetchError } = await supabase
    .from('gallery_photos')
    .select('id, src')
    .eq('id', id)
    .single();

  if (fetchError || !existing) {
    throw toServiceError(fetchError, 'Gallery photo not found.');
  }

  const nextSrc = await resolveImageInput('gallery', input);
  const patch: TablesUpdate<'gallery_photos'> = {};

  if (nextSrc) patch.src = nextSrc;
  if (input.caption !== undefined) {
    const caption = input.caption.trim();
    if (caption.length < 2 || caption.length > 140) {
      throw new SupabaseServiceError('Photo title must be between 2 and 140 characters.', {
        status: 400,
      });
    }
    patch.caption = caption;
  }
  if (input.captionTa !== undefined) {
    patch.caption_ta = input.captionTa.trim() || null;
  }
  if (input.subtitle !== undefined) {
    patch.subtitle = input.subtitle.trim() || null;
  }
  if (input.subtitleTa !== undefined) {
    patch.subtitle_ta = input.subtitleTa.trim() || null;
  }
  if (input.alt !== undefined) {
    patch.alt = input.alt.trim() || null;
  }

  const { data, error } = await supabase
    .from('gallery_photos')
    .update(patch)
    .eq('id', id)
    .select('id, src, alt, caption, caption_ta, subtitle, subtitle_ta, created_at')
    .single();

  if (error || !data) {
    if (nextSrc && nextSrc !== existing.src) {
      await cleanupOwnedStorageAsset('gallery', nextSrc);
    }
    throw toServiceError(error, 'Failed to update gallery photo.');
  }

  if (nextSrc && nextSrc !== existing.src) {
    await cleanupOwnedStorageAsset('gallery', existing.src);
  }

  return mapGalleryPhotoRow(data);
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { data, error } = await supabase
    .from('gallery_photos')
    .delete()
    .eq('id', id)
    .select('id, src')
    .maybeSingle();

  if (error) {
    throw toServiceError(error, 'Failed to delete gallery photo.');
  }

  if (data?.src) {
    await cleanupOwnedStorageAsset('gallery', data.src);
  }
}

// ============================================================================
// Daily Promises (public.daily_promises + Storage bucket "promise-images")
// ============================================================================

export async function fetchDailyPromises(): Promise<ManagedPromiseItem[]> {
  const { data, error } = await supabase
    .from('daily_promises')
    .select(
      'id, image_src, reference, reference_ta, verse, verse_ta, focus, focus_ta, reflection, reflection_ta, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch daily promise words.');
  }

  return (data ?? []).map(mapDailyPromiseRow);
}

export async function createDailyPromise(
  input: PromiseServiceInput
): Promise<ManagedPromiseItem> {
  await requireVerifiedAdminSession();

  const reference = input.reference?.trim() ?? '';
  const referenceTa = input.referenceTa?.trim() ?? '';
  const verse = input.verse?.trim() ?? '';
  const verseTa = input.verseTa?.trim() ?? '';
  const focus = input.focus?.trim() ?? '';
  const focusTa = input.focusTa?.trim() ?? '';
  const reflection = input.reflection?.trim() ?? '';
  const reflectionTa = input.reflectionTa?.trim() ?? '';

  const imageSrc = await resolveImageInput('promise-images', input);

  if (!imageSrc) {
    if (reference.length < 2 || reference.length > 100) {
      throw new SupabaseServiceError(
        'Please upload a Promise Word image or enter a Scripture reference (2–100 characters).',
        { status: 400 }
      );
    }
    if (verse.length < 5 || verse.length > 800) {
      throw new SupabaseServiceError(
        'Promise quote verse must be between 5 and 800 characters.',
        { status: 400 }
      );
    }
  }

  const cleanReference = reference || 'Daily Promise Word';
  const cleanFocus = focus || 'Daily Promise Word';
  const cleanReflection =
    reflection ||
    'Stand firmly on God’s faithful promise for your family and sanctuary fellowship today.';

  const row: TablesInsert<'daily_promises'> = {
    image_src: imageSrc ?? null,
    reference: cleanReference,
    reference_ta: referenceTa || (reference ? reference : 'தினசரி வாக்குத்தத்த வார்த்தை'),
    verse: verse || null,
    verse_ta: verseTa || verse || null,
    focus: cleanFocus,
    focus_ta: focusTa || cleanFocus,
    reflection: cleanReflection,
    reflection_ta: reflectionTa || cleanReflection,
  };

  const { data, error } = await supabase
    .from('daily_promises')
    .insert(row)
    .select(
      'id, image_src, reference, reference_ta, verse, verse_ta, focus, focus_ta, reflection, reflection_ta, created_at'
    )
    .single();

  if (error || !data) {
    await cleanupOwnedStorageAsset('promise-images', imageSrc);
    throw toServiceError(error, 'Failed to publish daily promise word.');
  }

  return mapDailyPromiseRow(data);
}

export async function updateDailyPromise(
  id: string,
  input: PromiseServiceInput
): Promise<ManagedPromiseItem> {
  await requireVerifiedAdminSession();

  const { data: existing, error: fetchError } = await supabase
    .from('daily_promises')
    .select('id, image_src')
    .eq('id', id)
    .single();

  if (fetchError || !existing) {
    throw toServiceError(fetchError, 'Daily promise record not found.');
  }

  const nextImageSrc = await resolveImageInput('promise-images', input);
  const patch: TablesUpdate<'daily_promises'> = {};

  if (nextImageSrc !== undefined) patch.image_src = nextImageSrc;
  if (input.reference !== undefined) {
    patch.reference = input.reference.trim() || 'Daily Promise Word';
  }
  if (input.referenceTa !== undefined) {
    patch.reference_ta = input.referenceTa.trim() || null;
  }
  if (input.verse !== undefined) patch.verse = input.verse.trim() || null;
  if (input.verseTa !== undefined) patch.verse_ta = input.verseTa.trim() || null;
  if (input.focus !== undefined) patch.focus = input.focus.trim() || null;
  if (input.focusTa !== undefined) patch.focus_ta = input.focusTa.trim() || null;
  if (input.reflection !== undefined) {
    patch.reflection = input.reflection.trim() || null;
  }
  if (input.reflectionTa !== undefined) {
    patch.reflection_ta = input.reflectionTa.trim() || null;
  }

  const { data, error } = await supabase
    .from('daily_promises')
    .update(patch)
    .eq('id', id)
    .select(
      'id, image_src, reference, reference_ta, verse, verse_ta, focus, focus_ta, reflection, reflection_ta, created_at'
    )
    .single();

  if (error || !data) {
    if (nextImageSrc && nextImageSrc !== existing.image_src) {
      await cleanupOwnedStorageAsset('promise-images', nextImageSrc);
    }
    throw toServiceError(error, 'Failed to update daily promise word.');
  }

  if (nextImageSrc && nextImageSrc !== existing.image_src) {
    await cleanupOwnedStorageAsset('promise-images', existing.image_src);
  }

  return mapDailyPromiseRow(data);
}

export async function deleteDailyPromise(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { data, error } = await supabase
    .from('daily_promises')
    .delete()
    .eq('id', id)
    .select('id, image_src')
    .maybeSingle();

  if (error) {
    throw toServiceError(error, 'Failed to delete daily promise word.');
  }

  if (data?.image_src) {
    await cleanupOwnedStorageAsset('promise-images', data.image_src);
  }
}

// ============================================================================
// Sermons (public.sermons)
// ============================================================================

export async function fetchSermons(): Promise<ManagedSermonItem[]> {
  const { data, error } = await supabase
    .from('sermons')
    .select(
      'id, youtube_id, url, label, label_ta, title_placeholder, title_placeholder_ta, speaker_placeholder, speaker_placeholder_ta, date_placeholder, date_placeholder_ta, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch sermons.');
  }

  return (data ?? []).map(mapSermonRow);
}

export async function createSermon(input: AddSermonInput): Promise<ManagedSermonItem> {
  await requireVerifiedAdminSession();

  const title = input.title.trim();
  if (title.length < 2 || title.length > 140) {
    throw new SupabaseServiceError('Sermon title must be between 2 and 140 characters.', {
      status: 400,
    });
  }

  const parsedYt = parseYouTubeLink(input.url);
  if (!parsedYt) {
    throw new SupabaseServiceError('Please provide a valid YouTube sermon link.', {
      status: 400,
    });
  }

  const speaker = input.speaker?.trim() || 'Bishop Rev. Dr. K. B. Edison';

  const row: TablesInsert<'sermons'> = {
    youtube_id: parsedYt.youtubeId,
    url: parsedYt.normalizedUrl,
    label: 'Sermon Broadcast',
    label_ta: 'தேவ செய்தி',
    title_placeholder: title,
    title_placeholder_ta: title,
    speaker_placeholder: speaker,
    speaker_placeholder_ta: speaker,
    date_placeholder: 'Added via Admin',
    date_placeholder_ta: 'நிர்வாகியால் சேர்க்கப்பட்டது',
  };

  const { data, error } = await supabase
    .from('sermons')
    .insert(row)
    .select(
      'id, youtube_id, url, label, label_ta, title_placeholder, title_placeholder_ta, speaker_placeholder, speaker_placeholder_ta, date_placeholder, date_placeholder_ta, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to add sermon.');
  }

  return mapSermonRow(data);
}

export async function updateSermon(
  id: string,
  input: UpdateSermonInput
): Promise<ManagedSermonItem> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'sermons'> = {};
  if (input.url !== undefined) {
    const parsedYt = parseYouTubeLink(input.url);
    if (!parsedYt) {
      throw new SupabaseServiceError('Please provide a valid YouTube sermon link.', {
        status: 400,
      });
    }
    patch.youtube_id = parsedYt.youtubeId;
    patch.url = parsedYt.normalizedUrl;
  }
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 2 || title.length > 140) {
      throw new SupabaseServiceError('Sermon title must be between 2 and 140 characters.', {
        status: 400,
      });
    }
    patch.title_placeholder = title;
  }
  if (input.titleTa !== undefined) patch.title_placeholder_ta = input.titleTa.trim() || null;
  if (input.speaker !== undefined) patch.speaker_placeholder = input.speaker.trim() || null;
  if (input.speakerTa !== undefined) patch.speaker_placeholder_ta = input.speakerTa.trim() || null;
  if (input.label !== undefined) patch.label = input.label.trim() || null;
  if (input.labelTa !== undefined) patch.label_ta = input.labelTa.trim() || null;
  if (input.dateLabel !== undefined) patch.date_placeholder = input.dateLabel.trim() || null;
  if (input.dateLabelTa !== undefined) patch.date_placeholder_ta = input.dateLabelTa.trim() || null;

  const { data, error } = await supabase
    .from('sermons')
    .update(patch)
    .eq('id', id)
    .select(
      'id, youtube_id, url, label, label_ta, title_placeholder, title_placeholder_ta, speaker_placeholder, speaker_placeholder_ta, date_placeholder, date_placeholder_ta, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update sermon.');
  }

  return mapSermonRow(data);
}

export async function deleteSermon(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('sermons').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete sermon.');
  }
}

// ============================================================================
// Testimonies (public.testimonies)
// ============================================================================

export async function fetchTestimonies(): Promise<ManagedTestimonyItem[]> {
  const { data, error } = await supabase
    .from('testimonies')
    .select('id, author_name, location, quote, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch testimonies.');
  }

  return (data ?? []).map(mapTestimonyRow);
}

export async function createTestimony(
  input: AddTestimonyInput
): Promise<ManagedTestimonyItem> {
  await requireVerifiedAdminSession();

  const authorName = input.authorName.trim();
  const quote = input.quote.trim();
  const location = input.location?.trim() || 'Chennai Congregation';

  if (authorName.length < 2 || authorName.length > 100) {
    throw new SupabaseServiceError('Name must be between 2 and 100 characters.', {
      status: 400,
    });
  }
  if (quote.length < 5 || quote.length > 1000) {
    throw new SupabaseServiceError(
      'Testimony message must be between 5 and 1000 characters.',
      { status: 400 }
    );
  }

  const row: TablesInsert<'testimonies'> = {
    author_name: authorName,
    location,
    quote,
  };

  const { data, error } = await supabase
    .from('testimonies')
    .insert(row)
    .select('id, author_name, location, quote, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to publish testimony.');
  }

  return mapTestimonyRow(data);
}

export async function updateTestimony(
  id: string,
  input: UpdateTestimonyInput
): Promise<ManagedTestimonyItem> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'testimonies'> = {};
  if (input.authorName !== undefined) {
    const authorName = input.authorName.trim();
    if (authorName.length < 2 || authorName.length > 100) {
      throw new SupabaseServiceError('Name must be between 2 and 100 characters.', {
        status: 400,
      });
    }
    patch.author_name = authorName;
  }
  if (input.location !== undefined) {
    patch.location = input.location.trim() || null;
  }
  if (input.quote !== undefined) {
    const quote = input.quote.trim();
    if (quote.length < 5 || quote.length > 1000) {
      throw new SupabaseServiceError(
        'Testimony message must be between 5 and 1000 characters.',
        { status: 400 }
      );
    }
    patch.quote = quote;
  }

  const { data, error } = await supabase
    .from('testimonies')
    .update(patch)
    .eq('id', id)
    .select('id, author_name, location, quote, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update testimony.');
  }

  return mapTestimonyRow(data);
}

export async function deleteTestimony(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('testimonies').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete testimony.');
  }
}

// ============================================================================
// Events (public.events)
// ============================================================================

export async function fetchEvents(): Promise<ManagedEventItem[]> {
  const { data, error } = await supabase
    .from('events')
    .select('id, title, event_date, event_time, location, description, created_at')
    .order('event_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch church events.');
  }

  return (data ?? []).map(mapEventRow);
}

export async function createEvent(input: AddEventInput): Promise<ManagedEventItem> {
  await requireVerifiedAdminSession();

  const title = input.title.trim();
  if (title.length < 2 || title.length > 140) {
    throw new SupabaseServiceError('Event title must be between 2 and 140 characters.', {
      status: 400,
    });
  }

  const eventDate = normalizeIsoDateForDb(input.date);

  const row: TablesInsert<'events'> = {
    title,
    event_date: eventDate,
    event_time: input.time?.trim().slice(0, 80) || null,
    location: input.location?.trim().slice(0, 140) || 'Hebron Castle Church Sanctuary',
    description: input.description?.trim().slice(0, 500) || null,
  };

  const { data, error } = await supabase
    .from('events')
    .insert(row)
    .select('id, title, event_date, event_time, location, description, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to publish event.');
  }

  return mapEventRow(data);
}

export async function updateEvent(
  id: string,
  input: UpdateEventInput
): Promise<ManagedEventItem> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'events'> = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 2 || title.length > 140) {
      throw new SupabaseServiceError('Event title must be between 2 and 140 characters.', {
        status: 400,
      });
    }
    patch.title = title;
  }
  if (input.date !== undefined) {
    patch.event_date = input.date ? normalizeIsoDateForDb(input.date) : null;
  }
  if (input.time !== undefined) patch.event_time = input.time.trim().slice(0, 80) || null;
  if (input.location !== undefined) {
    patch.location = input.location.trim().slice(0, 140) || null;
  }
  if (input.description !== undefined) {
    patch.description = input.description.trim().slice(0, 500) || null;
  }

  const { data, error } = await supabase
    .from('events')
    .update(patch)
    .eq('id', id)
    .select('id, title, event_date, event_time, location, description, created_at')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update event.');
  }

  return mapEventRow(data);
}

export async function deleteEvent(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete event.');
  }
}

// ============================================================================
// Branches (public.branches)
// ============================================================================

export async function fetchBranches(): Promise<ManagedBranchItem[]> {
  const { data, error } = await supabase
    .from('branches')
    .select(
      'id, name, name_ta, address, address_ta, city, city_ta, phone, service_timing_placeholder, service_timing_placeholder_ta, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to fetch branch churches.');
  }

  return (data ?? []).map(mapBranchRow);
}

export async function createBranch(input: AddBranchInput): Promise<ManagedBranchItem> {
  await requireVerifiedAdminSession();

  const name = stripRedundantBranchPrefix(input.name);
  const address = input.address.trim();
  const city = input.city?.trim() || null;
  const phone = input.phone?.trim();
  const timing = input.timing?.trim();

  if (name.length < 2 || name.length > 140) {
    throw new SupabaseServiceError('Branch name must be between 2 and 140 characters.', {
      status: 400,
    });
  }
  if (address.length < 3 || address.length > 250) {
    throw new SupabaseServiceError('Branch address must be between 3 and 250 characters.', {
      status: 400,
    });
  }

  const row: TablesInsert<'branches'> = {
    name,
    name_ta: name,
    address,
    address_ta: address,
    city,
    city_ta: city,
    phone: phone ? phone.slice(0, 40) : null,
    service_timing_placeholder: timing ? timing.slice(0, 120) : null,
    service_timing_placeholder_ta: timing ? timing.slice(0, 120) : null,
  };

  const { data, error } = await supabase
    .from('branches')
    .insert(row)
    .select(
      'id, name, name_ta, address, address_ta, city, city_ta, phone, service_timing_placeholder, service_timing_placeholder_ta, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to add branch church.');
  }

  return mapBranchRow(data);
}

export async function updateBranch(
  id: string,
  input: UpdateBranchInput
): Promise<ManagedBranchItem> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'branches'> = {};
  if (input.name !== undefined) {
    const name = stripRedundantBranchPrefix(input.name);
    if (name.length < 2 || name.length > 140) {
      throw new SupabaseServiceError('Branch name must be between 2 and 140 characters.', {
        status: 400,
      });
    }
    patch.name = name;
  }
  if (input.nameTa !== undefined) {
    patch.name_ta = stripRedundantBranchPrefix(input.nameTa) || null;
  }
  if (input.address !== undefined) {
    const address = input.address.trim();
    if (address.length < 3 || address.length > 250) {
      throw new SupabaseServiceError('Branch address must be between 3 and 250 characters.', {
        status: 400,
      });
    }
    patch.address = address;
  }
  if (input.addressTa !== undefined) patch.address_ta = input.addressTa.trim() || null;
  if (input.city !== undefined) patch.city = input.city.trim() || null;
  if (input.cityTa !== undefined) patch.city_ta = input.cityTa.trim() || null;
  if (input.phone !== undefined) patch.phone = input.phone.trim().slice(0, 40) || null;
  if (input.timing !== undefined) {
    patch.service_timing_placeholder = input.timing.trim().slice(0, 120) || null;
  }
  if (input.timingTa !== undefined) {
    patch.service_timing_placeholder_ta = input.timingTa.trim().slice(0, 120) || null;
  }

  const { data, error } = await supabase
    .from('branches')
    .update(patch)
    .eq('id', id)
    .select(
      'id, name, name_ta, address, address_ta, city, city_ta, phone, service_timing_placeholder, service_timing_placeholder_ta, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update branch church.');
  }

  return mapBranchRow(data);
}

export async function deleteBranch(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('branches').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete branch church.');
  }
}

// ============================================================================
// Site Settings (public.site_settings + Storage bucket "site-assets")
// ============================================================================

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('setting_key, setting_value');

  if (error) {
    throw toServiceError(error, 'Failed to fetch website settings.');
  }

  const merged: Record<string, string | undefined> = {};
  for (const row of data ?? []) {
    if (row.setting_key === SITE_SETTINGS_RECORD_KEY && isPlainRecord(row.setting_value)) {
      for (const [k, v] of Object.entries(row.setting_value)) {
        if (typeof v === 'string') {
          merged[k] = v;
        }
      }
    } else if (typeof row.setting_value === 'string') {
      merged[row.setting_key] = row.setting_value;
    } else if (
      isPlainRecord(row.setting_value) &&
      typeof row.setting_value.value === 'string'
    ) {
      merged[row.setting_key] = row.setting_value.value;
    }
  }

  return merged as SiteSettings;
}

export async function upsertSiteSettings(
  input: SiteSettings,
  options?: SiteSettingsUploadOptions
): Promise<SiteSettings> {
  await requireVerifiedAdminSession();

  const existing = options?.replace ? {} : await fetchSiteSettings();
  const next: Record<string, string | undefined> = { ...existing };

  for (const [key, rawValue] of Object.entries(input)) {
    if (typeof rawValue === 'string') {
      next[key] = rawValue.trim();
    }
  }

  for (const imageKey of SITE_IMAGE_SETTING_KEYS) {
    const file = options?.imageFiles?.[imageKey];
    const currentValue = next[imageKey];

    if (file) {
      const uploaded = await uploadStorageImage('site-assets', file, {
        folder: imageKey,
      });
      next[imageKey] = uploaded.publicUrl;
      if (existing[imageKey] && existing[imageKey] !== uploaded.publicUrl) {
        await cleanupOwnedStorageAsset('site-assets', existing[imageKey]);
      }
      continue;
    }

    if (currentValue && currentValue.startsWith('data:image/')) {
      const uploaded = await uploadStorageDataUrl('site-assets', currentValue, {
        folder: imageKey,
      });
      next[imageKey] = uploaded.publicUrl;
      if (existing[imageKey] && existing[imageKey] !== uploaded.publicUrl) {
        await cleanupOwnedStorageAsset('site-assets', existing[imageKey]);
      }
      continue;
    }

    if (currentValue && !isValidSafeImageSrc(currentValue)) {
      throw new SupabaseServiceError(
        `Invalid image URL for ${imageKey}. Use an https:// URL, /assets/... path, or upload an image file.`,
        { status: 400 }
      );
    }

    if (!currentValue && existing[imageKey]) {
      await cleanupOwnedStorageAsset('site-assets', existing[imageKey]);
    }
  }

  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(next)) {
    if (typeof value === 'string' && value.length > 0) {
      sanitized[key] = value;
    }
  }

  const { data, error } = await supabase
    .from('site_settings')
    .upsert(
      {
        setting_key: SITE_SETTINGS_RECORD_KEY,
        setting_value: sanitized as NonNullable<Json>,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'setting_key' }
    )
    .select('setting_value')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to save website settings.');
  }

  return isPlainRecord(data.setting_value)
    ? (data.setting_value as SiteSettings)
    : (sanitized as SiteSettings);
}

/**
 * Fetches all public church content tables and settings in parallel.
 */
export async function fetchAllPublicContent(): Promise<PublicChurchContentBundle> {
  const [songs, photos, promises, sermons, testimonies, events, branches, settings] =
    await Promise.all([
      fetchSongs(),
      fetchGalleryPhotos(),
      fetchDailyPromises(),
      fetchSermons(),
      fetchTestimonies(),
      fetchEvents(),
      fetchBranches(),
      fetchSiteSettings(),
    ]);

  return {
    songs,
    photos,
    promises,
    sermons,
    testimonies,
    events,
    branches,
    settings,
  };
}
