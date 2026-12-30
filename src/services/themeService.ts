import type { Json } from '../lib/database.types';
import {
  ORIGINAL_THEME_CONFIG,
  isValidHexColor,
  sanitizeThemeColors,
  type SavedCustomTheme,
  type ThemeColors,
  type WebsiteThemeConfig,
} from '../lib/themeConfig';
import { SupabaseServiceError, supabase, toServiceError } from '../lib/supabase';
import { requireVerifiedAdminSession } from './authService';

const ACTIVE_THEME_KEY = 'active_theme';
const CUSTOM_THEMES_KEY = 'custom_themes';

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateThemeColorsOrThrow(colors: ThemeColors): ThemeColors {
  const keys: Array<keyof ThemeColors> = [
    'primary',
    'secondary',
    'accent',
    'pageBg',
    'sectionBg',
    'textMain',
    'buttonText',
    'navBg',
    'footerBg',
  ];
  for (const key of keys) {
    const rawVal = colors[key];
    if (key === 'sliderBg' && rawVal === undefined) continue;
    if (!rawVal || !isValidHexColor(rawVal)) {
      throw new SupabaseServiceError(
        `Invalid HEX colour code for "${key}". Use format #RRGGBB.`,
        { status: 400 }
      );
    }
  }
  return sanitizeThemeColors(colors);
}

/**
 * Public read: fetches the currently published active website theme from Supabase.
 */
export async function fetchActiveWebsiteTheme(): Promise<WebsiteThemeConfig> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('setting_value')
    .eq('setting_key', ACTIVE_THEME_KEY)
    .maybeSingle();

  if (error) {
    throw toServiceError(error, 'Failed to fetch active website theme.');
  }

  if (!data || !isPlainRecord(data.setting_value)) {
    return {
      ...ORIGINAL_THEME_CONFIG,
      colors: { ...ORIGINAL_THEME_CONFIG.colors },
    };
  }

  const raw = data.setting_value;
  return {
    presetId:
      typeof raw.presetId === 'string' && raw.presetId.trim()
        ? raw.presetId.trim()
        : ORIGINAL_THEME_CONFIG.presetId,
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim()
        : ORIGINAL_THEME_CONFIG.name,
    colors: sanitizeThemeColors(
      isPlainRecord(raw.colors)
        ? (raw.colors as Partial<Record<keyof ThemeColors, unknown>>)
        : undefined
    ),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy : undefined,
  };
}

/**
 * Fetches saved custom theme presets from Supabase site_settings.
 */
export async function fetchSavedCustomThemes(): Promise<SavedCustomTheme[]> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('setting_value')
    .eq('setting_key', CUSTOM_THEMES_KEY)
    .maybeSingle();

  if (error) {
    throw toServiceError(error, 'Failed to fetch saved custom themes.');
  }

  if (!data || !Array.isArray(data.setting_value)) {
    return [];
  }

  const result: SavedCustomTheme[] = [];
  for (const item of data.setting_value) {
    if (!isPlainRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.name !== 'string') continue;
    result.push({
      id: item.id,
      name: item.name,
      colors: sanitizeThemeColors(
        isPlainRecord(item.colors)
          ? (item.colors as Partial<Record<keyof ThemeColors, unknown>>)
          : undefined
      ),
      createdAt:
        typeof item.createdAt === 'string'
          ? item.createdAt
          : new Date().toISOString(),
    });
  }
  return result;
}

/**
 * Admin-only: publishes a confirmed theme configuration to Supabase so all visitors see it.
 */
export async function publishWebsiteTheme(
  config: WebsiteThemeConfig
): Promise<WebsiteThemeConfig> {
  const verified = await requireVerifiedAdminSession();
  const safeColors = validateThemeColorsOrThrow(config.colors);
  const name = config.name.trim() || 'Custom Theme';
  if (name.length > 80) {
    throw new SupabaseServiceError('Theme name must be 80 characters or fewer.', {
      status: 400,
    });
  }

  const payload: WebsiteThemeConfig = {
    presetId: config.presetId.trim() || 'custom',
    name,
    colors: safeColors,
    updatedAt: new Date().toISOString(),
    updatedBy: verified.session.user.email ?? verified.profile.fullName ?? 'admin',
  };

  const { data, error } = await supabase
    .from('site_settings')
    .upsert(
      {
        setting_key: ACTIVE_THEME_KEY,
        setting_value: payload as unknown as NonNullable<Json>,
        updated_at: payload.updatedAt,
      },
      { onConflict: 'setting_key' }
    )
    .select('setting_value')
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to publish website theme.');
  }

  return payload;
}

/**
 * Admin-only: resets the published active website theme back to Original Blue & Gold.
 */
export async function resetWebsiteThemeToOriginal(): Promise<WebsiteThemeConfig> {
  return publishWebsiteTheme({
    ...ORIGINAL_THEME_CONFIG,
    colors: { ...ORIGINAL_THEME_CONFIG.colors },
  });
}

/**
 * Admin-only: saves a named custom theme to Supabase without publishing it live.
 */
export async function saveNamedCustomTheme(
  nameInput: string,
  colors: ThemeColors
): Promise<SavedCustomTheme[]> {
  await requireVerifiedAdminSession();
  const name = nameInput.trim();
  if (name.length < 2 || name.length > 60) {
    throw new SupabaseServiceError(
      'Custom theme name must be between 2 and 60 characters.',
      { status: 400 }
    );
  }
  const safeColors = validateThemeColorsOrThrow(colors);
  const existing = await fetchSavedCustomThemes();

  const newEntry: SavedCustomTheme = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    colors: safeColors,
    createdAt: new Date().toISOString(),
  };

  const next = [newEntry, ...existing].slice(0, 20);

  const { error } = await supabase
    .from('site_settings')
    .upsert(
      {
        setting_key: CUSTOM_THEMES_KEY,
        setting_value: next as unknown as NonNullable<Json>,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'setting_key' }
    );

  if (error) {
    throw toServiceError(error, 'Failed to save custom theme.');
  }

  return next;
}

/**
 * Admin-only: deletes a saved custom theme from Supabase (does not affect the active published theme).
 */
export async function deleteSavedCustomTheme(
  id: string
): Promise<SavedCustomTheme[]> {
  await requireVerifiedAdminSession();
  const existing = await fetchSavedCustomThemes();
  const next = existing.filter((item) => item.id !== id);

  const { error } = await supabase
    .from('site_settings')
    .upsert(
      {
        setting_key: CUSTOM_THEMES_KEY,
        setting_value: next as unknown as NonNullable<Json>,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'setting_key' }
    );

  if (error) {
    throw toServiceError(error, 'Failed to delete saved custom theme.');
  }

  return next;
}
