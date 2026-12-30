import type { SiteSettings } from '../context/ChurchContentContext';
import {
  deleteStorageImage,
  extractStorageObjectFromUrl,
  type StorageBucket,
} from './storageService';

const URL_EXTRACT_REGEX = /https?:\/\/[^\s"'<>]+/g;

/**
 * Collects every URL referenced across the saved site settings (including all
 * JSON-backed CMS catalogs) so shared Storage objects are never deleted while
 * still referenced by another record or section.
 */
export function collectSiteSettingsUrls(
  settings: SiteSettings,
  overrides?: Partial<SiteSettings>
): Set<string> {
  const merged: SiteSettings = { ...settings, ...overrides };
  const urls = new Set<string>();

  for (const value of Object.values(merged)) {
    if (typeof value !== 'string' || !value.trim()) continue;
    const matches = value.match(URL_EXTRACT_REGEX);
    if (matches) {
      for (const m of matches) {
        urls.add(m.replace(/[\\),;]+$/, ''));
      }
    }
  }

  return urls;
}

/**
 * Safely deletes a previously owned Storage object ONLY after the database
 * update has succeeded and ONLY if no active record in `activeUrls` still
 * references the same URL. External URLs are never deleted. Deletion failures
 * are logged and never thrown so the DB update remains intact.
 */
export async function cleanupOwnedSiteAssetIfUnreferenced(
  expectedBucket: StorageBucket,
  previousUrl: string | undefined | null,
  activeUrls: Set<string>
): Promise<{ deleted: boolean; reason?: string }> {
  const trimmed = previousUrl?.trim();
  if (!trimmed) return { deleted: false, reason: 'empty' };

  const ref = extractStorageObjectFromUrl(trimmed);
  if (!ref || ref.bucket !== expectedBucket) {
    return { deleted: false, reason: 'external-or-other-bucket' };
  }

  if (activeUrls.has(trimmed)) {
    return { deleted: false, reason: 'still-referenced' };
  }

  try {
    await deleteStorageImage(ref.bucket, ref.path);
    return { deleted: true };
  } catch (err) {
    console.warn(
      `[storageCleanup] Failed to remove orphaned asset "${ref.bucket}/${ref.path}" after DB save:`,
      err
    );
    return { deleted: false, reason: 'delete-failed' };
  }
}
