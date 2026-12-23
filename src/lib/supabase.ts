import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const globalForSupabase = globalThis as typeof globalThis & {
  __hebronSupabaseClient?: SupabaseClient<Database>;
};

export interface SupabaseErrorMetadata {
  code?: string;
  status?: number;
  details?: string;
  hint?: string;
}

/**
 * Typed error raised by Supabase service helpers without leaking internal credentials.
 */
export class SupabaseServiceError extends Error {
  readonly code?: string;
  readonly status?: number;
  readonly details?: string;
  readonly hint?: string;

  constructor(message: string, meta: SupabaseErrorMetadata = {}) {
    super(message);
    this.name = 'SupabaseServiceError';
    this.code = meta.code;
    this.status = meta.status;
    this.details = meta.details;
    this.hint = meta.hint;
  }
}

function isBrowserSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { role?: string };
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

function readSupabaseConfig(): { url: string; anonKey: string } {
  const url = (import.meta.env?.VITE_SUPABASE_URL ?? '').trim();
  const anonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY ?? '').trim();

  if (!url || !anonKey) {
    throw new SupabaseServiceError(
      'Missing Supabase configuration. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env.local.'
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new SupabaseServiceError('Invalid VITE_SUPABASE_URL format.');
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new SupabaseServiceError('VITE_SUPABASE_URL must use https or http.');
  }

  if (isBrowserSecretKey(anonKey)) {
    throw new SupabaseServiceError(
      'Refusing to initialize browser client with a secret or service_role key.'
    );
  }

  return { url: parsedUrl.origin, anonKey };
}

function createSingletonClient(): SupabaseClient<Database> {
  if (globalForSupabase.__hebronSupabaseClient) {
    return globalForSupabase.__hebronSupabaseClient;
  }

  const { url, anonKey } = readSupabaseConfig();
  const client = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'hebron-castle-church-auth',
    },
  });

  globalForSupabase.__hebronSupabaseClient = client;
  return client;
}

/**
 * Reusable singleton Supabase client typed against the live database schema.
 */
export const supabase: SupabaseClient<Database> = createSingletonClient();

export function getSupabaseClient(): SupabaseClient<Database> {
  return supabase;
}

/**
 * Converts unknown Supabase/PostgREST/Storage errors into a consistent SupabaseServiceError.
 */
export function toServiceError(
  error: unknown,
  fallbackMessage: string
): SupabaseServiceError {
  if (error instanceof SupabaseServiceError) {
    return error;
  }

  if (error && typeof error === 'object') {
    const candidate = error as {
      message?: unknown;
      code?: unknown;
      status?: unknown;
      statusCode?: unknown;
      details?: unknown;
      hint?: unknown;
    };
    const message =
      typeof candidate.message === 'string' && candidate.message.trim()
        ? candidate.message.trim()
        : fallbackMessage;
    const status =
      typeof candidate.status === 'number'
        ? candidate.status
        : typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : undefined;

    return new SupabaseServiceError(message, {
      code: typeof candidate.code === 'string' ? candidate.code : undefined,
      status,
      details: typeof candidate.details === 'string' ? candidate.details : undefined,
      hint: typeof candidate.hint === 'string' ? candidate.hint : undefined,
    });
  }

  if (error instanceof Error && error.message.trim()) {
    return new SupabaseServiceError(error.message.trim());
  }

  return new SupabaseServiceError(fallbackMessage);
}
