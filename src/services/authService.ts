import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { Tables } from '../lib/database.types';
import { SupabaseServiceError, supabase, toServiceError } from '../lib/supabase';

export type AdminProfileRow = Tables<'admin_profiles'>;

export interface AdminProfile {
  id: string;
  fullName: string | null;
  role: 'admin';
  createdAt: string;
}

export interface VerifiedAdminSession {
  session: Session;
  user: User;
  profile: AdminProfile;
}

function mapAdminProfile(row: AdminProfileRow): AdminProfile {
  if (row.role !== 'admin') {
    throw new SupabaseServiceError(
      'Access denied: account does not hold the church admin role.',
      { status: 403 }
    );
  }
  return {
    id: row.id,
    fullName: row.full_name,
    role: 'admin',
    createdAt: row.created_at,
  };
}

/**
 * Verifies that the given user ID exists in public.admin_profiles with role = 'admin'.
 */
export async function verifyAdminProfile(userId: string): Promise<AdminProfile | null> {
  if (!userId.trim()) return null;

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('id, full_name, role, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw toServiceError(error, 'Failed to verify admin profile permissions.');
  }

  if (!data || data.role !== 'admin') {
    return null;
  }

  return mapAdminProfile(data);
}

/**
 * Signs in a church admin with email and password, verifying membership in admin_profiles.
 */
export async function signInAdmin(
  email: string,
  password: string
): Promise<VerifiedAdminSession> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    throw new SupabaseServiceError('Email and password are required to sign in.', {
      status: 400,
    });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data.session || !data.user) {
    throw toServiceError(error, 'Invalid admin email or password.');
  }

  try {
    const profile = await verifyAdminProfile(data.user.id);
    if (!profile) {
      await supabase.auth.signOut();
      throw new SupabaseServiceError(
        'Access denied: this account is not registered as a church admin.',
        { status: 403 }
      );
    }

    return {
      session: data.session,
      user: data.user,
      profile,
    };
  } catch (err) {
    await supabase.auth.signOut().catch(() => undefined);
    throw toServiceError(err, 'Unable to verify church admin permissions.');
  }
}

/**
 * Signs out the current Supabase Auth session.
 */
export async function signOutAdmin(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw toServiceError(error, 'Failed to sign out of admin session.');
  }
}

/**
 * Retrieves the current Supabase Auth session without creating duplicate client state.
 */
export async function getAdminSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw toServiceError(error, 'Failed to retrieve current auth session.');
  }
  return data.session;
}

/**
 * Returns the active session only if the signed-in user is verified in admin_profiles.
 * Non-admin sessions are cleared automatically.
 */
export async function getVerifiedAdminSession(): Promise<VerifiedAdminSession | null> {
  const session = await getAdminSession();
  if (!session?.user) {
    return null;
  }

  const profile = await verifyAdminProfile(session.user.id);
  if (!profile) {
    await supabase.auth.signOut().catch(() => undefined);
    return null;
  }

  return {
    session,
    user: session.user,
    profile,
  };
}

/**
 * Verifies the current password and updates the authenticated admin's Supabase Auth password.
 */
export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!currentPassword || !newPassword) {
    throw new SupabaseServiceError(
      'Current password and new password are required.',
      { status: 400 }
    );
  }
  if (newPassword.length < 8) {
    throw new SupabaseServiceError(
      'New password must be at least 8 characters long.',
      { status: 400 }
    );
  }
  if (currentPassword === newPassword) {
    throw new SupabaseServiceError(
      'New password must be different from the current password.',
      { status: 400 }
    );
  }

  const verified = await requireVerifiedAdminSession();
  const adminEmail = verified.user.email;
  if (!adminEmail) {
    throw new SupabaseServiceError(
      'Admin account email is unavailable in the active session.',
      { status: 400 }
    );
  }

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: currentPassword,
  });

  if (reauthError) {
    throw new SupabaseServiceError('Current password is incorrect.', {
      status: 401,
    });
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    throw toServiceError(updateError, 'Failed to update admin password.');
  }
}

/**
 * Guards admin-only DB and Storage mutations by enforcing a verified admin session.
 */
export async function requireVerifiedAdminSession(): Promise<VerifiedAdminSession> {
  const verified = await getVerifiedAdminSession();
  if (!verified) {
    throw new SupabaseServiceError(
      'Unauthorized. Please sign in with an authorized church admin account.',
      { status: 401 }
    );
  }
  return verified;
}

/**
 * Subscribes to Supabase Auth state changes and re-verifies admin_profiles on sign-in/refresh.
 */
export function subscribeToAdminAuthChanges(
  callback: (event: AuthChangeEvent, verifiedSession: VerifiedAdminSession | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    if (!session?.user) {
      callback(event, null);
      return;
    }

    void verifyAdminProfile(session.user.id)
      .then((profile) => {
        if (!profile) {
          void supabase.auth.signOut().catch(() => undefined);
          callback(event, null);
          return;
        }
        callback(event, {
          session,
          user: session.user,
          profile,
        });
      })
      .catch(() => {
        callback(event, null);
      });
  });

  return () => {
    subscription.unsubscribe();
  };
}
