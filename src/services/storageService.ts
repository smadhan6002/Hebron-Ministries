import { SupabaseServiceError, supabase, toServiceError } from '../lib/supabase';
import { requireVerifiedAdminSession } from './authService';

export const STORAGE_BUCKETS = ['gallery', 'promise-images', 'site-assets'] as const;
export type StorageBucket = (typeof STORAGE_BUCKETS)[number];

export const MAX_STORAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export interface UploadedStorageAsset {
  bucket: StorageBucket;
  path: string;
  publicUrl: string;
}

export interface StorageUploadOptions {
  path?: string;
  folder?: string;
  upsert?: boolean;
  cacheControl?: string;
}

function assertValidBucket(bucket: StorageBucket): void {
  if (!STORAGE_BUCKETS.includes(bucket)) {
    throw new SupabaseServiceError(`Unsupported storage bucket: ${bucket}`, {
      status: 400,
    });
  }
}

function sanitizeStoragePath(rawPath: string): string {
  const cleaned = rawPath.trim().replace(/^\/+/, '').replace(/\\+/g, '/');
  if (!cleaned || cleaned.includes('..')) {
    throw new SupabaseServiceError('Invalid storage object path.', { status: 400 });
  }
  return cleaned;
}

function validateUploadPayload(size: number, contentType: string): string {
  const normalizedType = contentType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : contentType.toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(normalizedType)) {
    throw new SupabaseServiceError(
      'Invalid image format. Only PNG, JPG, and WebP images are supported.',
      { status: 400 }
    );
  }
  if (size <= 0 || size > MAX_STORAGE_UPLOAD_BYTES) {
    throw new SupabaseServiceError('Image file size must be between 1 byte and 5 MB.', {
      status: 400,
    });
  }
  return normalizedType;
}

function buildObjectPath(
  ext: string,
  options?: Pick<StorageUploadOptions, 'path' | 'folder'>
): string {
  if (options?.path) {
    return sanitizeStoragePath(options.path);
  }
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const folder = options?.folder ? `${sanitizeStoragePath(options.folder)}/` : '';
  return `${folder}${id}.${ext}`;
}

function parseDataUrlToBlob(dataUrl: string): { blob: Blob; contentType: string; ext: string } {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) {
    throw new SupabaseServiceError(
      'Invalid image data URL. Only base64 PNG, JPG, or WebP images are allowed.',
      { status: 400 }
    );
  }

  const rawMime = match[1].toLowerCase();
  const contentType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const base64 = match[2];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  const validatedMime = validateUploadPayload(bytes.byteLength, contentType);
  const ext = MIME_TO_EXT[validatedMime] ?? 'jpg';
  return {
    blob: new Blob([bytes], { type: validatedMime }),
    contentType: validatedMime,
    ext,
  };
}

async function uploadBlobToBucket(
  bucket: StorageBucket,
  payload: Blob | File,
  contentType: string,
  ext: string,
  options?: StorageUploadOptions
): Promise<UploadedStorageAsset> {
  assertValidBucket(bucket);
  await requireVerifiedAdminSession();

  const targetPath = buildObjectPath(ext, options);
  const { data, error } = await supabase.storage.from(bucket).upload(targetPath, payload, {
    contentType,
    cacheControl: options?.cacheControl ?? '3600',
    upsert: Boolean(options?.upsert),
  });

  if (error || !data) {
    throw toServiceError(error, `Failed to upload image to ${bucket} bucket.`);
  }

  return {
    bucket,
    path: data.path,
    publicUrl: getPublicImageUrl(bucket, data.path),
  };
}

/**
 * Returns the public CDN URL for an object stored in a public Supabase Storage bucket.
 */
export function getPublicImageUrl(bucket: StorageBucket, objectPath: string): string {
  assertValidBucket(bucket);
  const cleanPath = sanitizeStoragePath(objectPath);
  const { data } = supabase.storage.from(bucket).getPublicUrl(cleanPath);
  return data.publicUrl;
}

/**
 * Uploads a File object to one of the church Storage buckets (requires verified admin session).
 */
export async function uploadStorageImage(
  bucket: StorageBucket,
  file: File,
  options?: StorageUploadOptions
): Promise<UploadedStorageAsset> {
  const contentType = validateUploadPayload(file.size, file.type);
  const ext = MIME_TO_EXT[contentType] ?? 'jpg';
  return uploadBlobToBucket(bucket, file, contentType, ext, options);
}

/**
 * Uploads a base64 image Data URL (PNG/JPG/WebP) to a Storage bucket (requires verified admin session).
 */
export async function uploadStorageDataUrl(
  bucket: StorageBucket,
  dataUrl: string,
  options?: StorageUploadOptions
): Promise<UploadedStorageAsset> {
  const { blob, contentType, ext } = parseDataUrlToBlob(dataUrl);
  return uploadBlobToBucket(bucket, blob, contentType, ext, options);
}

/**
 * Replaces an existing Storage object at `objectPath` using upsert=true (requires verified admin session).
 */
export async function updateStorageImage(
  bucket: StorageBucket,
  objectPath: string,
  source: File | string
): Promise<UploadedStorageAsset> {
  const cleanPath = sanitizeStoragePath(objectPath);
  if (typeof source === 'string') {
    return uploadStorageDataUrl(bucket, source, { path: cleanPath, upsert: true });
  }
  return uploadStorageImage(bucket, source, { path: cleanPath, upsert: true });
}

/**
 * Deletes an object from a Storage bucket (requires verified admin session).
 */
export async function deleteStorageImage(
  bucket: StorageBucket,
  objectPath: string
): Promise<void> {
  assertValidBucket(bucket);
  await requireVerifiedAdminSession();
  const cleanPath = sanitizeStoragePath(objectPath);

  const { error } = await supabase.storage.from(bucket).remove([cleanPath]);
  if (error) {
    throw toServiceError(error, `Failed to delete image from ${bucket} bucket.`);
  }
}

/**
 * Extracts the bucket and object path when a URL points to this project's public Storage endpoint.
 */
export function extractStorageObjectFromUrl(
  publicUrl: string
): { bucket: StorageBucket; path: string } | null {
  const baseUrl = (import.meta.env?.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!baseUrl || !publicUrl) return null;

  try {
    const parsed = new URL(publicUrl);
    const configured = new URL(baseUrl);
    if (parsed.origin !== configured.origin) return null;

    const prefix = '/storage/v1/object/public/';
    if (!parsed.pathname.startsWith(prefix)) return null;

    const remainder = parsed.pathname.slice(prefix.length);
    const slashIdx = remainder.indexOf('/');
    if (slashIdx <= 0) return null;

    const bucketCandidate = remainder.slice(0, slashIdx) as StorageBucket;
    if (!STORAGE_BUCKETS.includes(bucketCandidate)) return null;

    const objectPath = decodeURIComponent(remainder.slice(slashIdx + 1));
    if (!objectPath || objectPath.includes('..')) return null;

    return { bucket: bucketCandidate, path: objectPath };
  } catch {
    return null;
  }
}
