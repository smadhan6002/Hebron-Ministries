import type { Tables, TablesInsert, TablesUpdate } from '../lib/database.types';
import { SupabaseServiceError, supabase, toServiceError } from '../lib/supabase';
import { requireVerifiedAdminSession } from './authService';

export const PRAYER_REQUEST_STATUSES = ['new', 'read', 'praying', 'completed'] as const;
export type PrayerRequestStatus = (typeof PRAYER_REQUEST_STATUSES)[number];

export const MEMBERSHIP_APPLICATION_STATUSES = [
  'new',
  'reviewed',
  'approved',
  'rejected',
] as const;
export type MembershipApplicationStatus =
  (typeof MEMBERSHIP_APPLICATION_STATUSES)[number];

export interface PrayerRequestInput {
  name: string;
  contactNumber: string;
  prayerRequest: string;
  wantContact: boolean;
  language?: 'en' | 'ta' | string;
}

export interface PrayerRequestRecord {
  id: string;
  name: string;
  contactNumber: string;
  prayerRequest: string;
  wantContact: boolean;
  language: string | null;
  status: PrayerRequestStatus;
  adminNotes: string | null;
  createdAt: string;
}

export interface MembershipApplicationInput {
  name: string;
  familyMembers: number;
  age: number;
  address: string;
  gender: string;
  mobileNumber: string;
  whatsappNumber: string;
  maritalStatus: string;
  acceptedChrist: string;
  homeVisit: string;
  seasonalGreetings: string;
  baptism: string;
}

export interface MembershipApplicationRecord extends MembershipApplicationInput {
  id: string;
  status: MembershipApplicationStatus;
  adminNotes: string | null;
  createdAt: string;
}

type PrayerRequestRow = Tables<'prayer_requests'>;
type MembershipApplicationRow = Tables<'membership_applications'>;

function mapPrayerRequestRow(row: PrayerRequestRow): PrayerRequestRecord {
  const status = PRAYER_REQUEST_STATUSES.includes(row.status as PrayerRequestStatus)
    ? (row.status as PrayerRequestStatus)
    : 'new';

  return {
    id: row.id,
    name: row.name,
    contactNumber: row.contact_number,
    prayerRequest: row.prayer_request,
    wantContact: row.want_contact,
    language: row.language,
    status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
  };
}

function mapMembershipRow(row: MembershipApplicationRow): MembershipApplicationRecord {
  const status = MEMBERSHIP_APPLICATION_STATUSES.includes(
    row.status as MembershipApplicationStatus
  )
    ? (row.status as MembershipApplicationStatus)
    : 'new';

  return {
    id: row.id,
    name: row.name,
    familyMembers: row.family_members,
    age: row.age,
    address: row.address,
    gender: row.gender,
    mobileNumber: row.mobile_number,
    whatsappNumber: row.whatsapp_number,
    maritalStatus: row.marital_status,
    acceptedChrist: row.accepted_christ,
    homeVisit: row.home_visit,
    seasonalGreetings: row.seasonal_greetings,
    baptism: row.baptism,
    status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
  };
}

function assertMinDigits(raw: string, fieldLabel: string, minDigits = 7): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < minDigits) {
    throw new SupabaseServiceError(`Please enter a valid ${fieldLabel}.`, {
      status: 400,
    });
  }
  return trimmed;
}

function assertRequiredText(raw: string, fieldLabel: string, minLen = 1): string {
  const trimmed = raw.trim();
  if (trimmed.length < minLen) {
    throw new SupabaseServiceError(`${fieldLabel} is required.`, { status: 400 });
  }
  return trimmed;
}

/**
 * Inserts a public prayer request into public.prayer_requests.
 * Does not chain .select() because anon RLS allows INSERT only (SELECT is admin-only).
 */
export async function submitPrayerRequest(input: PrayerRequestInput): Promise<void> {
  const payload: TablesInsert<'prayer_requests'> = {
    name: assertRequiredText(input.name, 'Name'),
    contact_number: assertMinDigits(input.contactNumber, 'contact number'),
    prayer_request: assertRequiredText(input.prayerRequest, 'Prayer request', 3),
    want_contact: Boolean(input.wantContact),
    language: input.language === 'ta' ? 'ta' : 'en',
  };

  const { error } = await supabase.from('prayer_requests').insert(payload);
  if (error) {
    throw toServiceError(
      error,
      'Failed to submit your prayer request. Please try again.'
    );
  }
}

/**
 * Lists all prayer requests (requires a verified authenticated admin session).
 */
export async function listPrayerRequests(): Promise<PrayerRequestRecord[]> {
  await requireVerifiedAdminSession();

  const { data, error } = await supabase
    .from('prayer_requests')
    .select(
      'id, name, contact_number, prayer_request, want_contact, language, status, admin_notes, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to load prayer requests.');
  }

  return (data ?? []).map(mapPrayerRequestRow);
}

/**
 * Updates status or admin notes on a prayer request (requires verified admin session).
 */
export async function updatePrayerRequest(
  id: string,
  updates: { status?: PrayerRequestStatus; adminNotes?: string | null }
): Promise<PrayerRequestRecord> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'prayer_requests'> = {};
  if (updates.status !== undefined) {
    if (!PRAYER_REQUEST_STATUSES.includes(updates.status)) {
      throw new SupabaseServiceError(`Invalid prayer request status: ${updates.status}`, {
        status: 400,
      });
    }
    patch.status = updates.status;
  }
  if (updates.adminNotes !== undefined) {
    patch.admin_notes = updates.adminNotes?.trim() || null;
  }

  const { data, error } = await supabase
    .from('prayer_requests')
    .update(patch)
    .eq('id', id)
    .select(
      'id, name, contact_number, prayer_request, want_contact, language, status, admin_notes, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update prayer request.');
  }

  return mapPrayerRequestRow(data);
}

/**
 * Deletes a prayer request by ID (requires verified admin session).
 */
export async function deletePrayerRequest(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase.from('prayer_requests').delete().eq('id', id);
  if (error) {
    throw toServiceError(error, 'Failed to delete prayer request.');
  }
}

/**
 * Inserts a public membership application into public.membership_applications.
 * Does not chain .select() because anon RLS allows INSERT only (SELECT is admin-only).
 */
export async function submitMembershipApplication(
  input: MembershipApplicationInput
): Promise<void> {
  const familyMembers = Number(input.familyMembers);
  if (!Number.isInteger(familyMembers) || familyMembers < 1) {
    throw new SupabaseServiceError(
      'Number of family members must be a whole number of at least 1.',
      { status: 400 }
    );
  }

  const age = Number(input.age);
  if (!Number.isInteger(age) || age < 1 || age > 120) {
    throw new SupabaseServiceError('Age must be a whole number between 1 and 120.', {
      status: 400,
    });
  }

  const payload: TablesInsert<'membership_applications'> = {
    name: assertRequiredText(input.name, 'Name'),
    family_members: familyMembers,
    age,
    address: assertRequiredText(input.address, 'Address', 5),
    gender: assertRequiredText(input.gender, 'Gender'),
    mobile_number: assertMinDigits(input.mobileNumber, 'mobile number'),
    whatsapp_number: assertMinDigits(input.whatsappNumber, 'WhatsApp number'),
    marital_status: assertRequiredText(input.maritalStatus, 'Marital status'),
    accepted_christ: assertRequiredText(
      input.acceptedChrist,
      'Accepted Christ response'
    ),
    home_visit: assertRequiredText(input.homeVisit, 'Home visit response'),
    seasonal_greetings: assertRequiredText(
      input.seasonalGreetings,
      'Seasonal greetings response'
    ),
    baptism: assertRequiredText(input.baptism, 'Baptism response'),
  };

  const { error } = await supabase.from('membership_applications').insert(payload);
  if (error) {
    throw toServiceError(
      error,
      'Failed to submit your membership application. Please try again.'
    );
  }
}

/**
 * Lists all membership applications (requires verified admin session).
 */
export async function listMembershipApplications(): Promise<
  MembershipApplicationRecord[]
> {
  await requireVerifiedAdminSession();

  const { data, error } = await supabase
    .from('membership_applications')
    .select(
      'id, name, family_members, age, address, gender, mobile_number, whatsapp_number, marital_status, accepted_christ, home_visit, seasonal_greetings, baptism, status, admin_notes, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw toServiceError(error, 'Failed to load membership applications.');
  }

  return (data ?? []).map(mapMembershipRow);
}

/**
 * Updates review status or admin notes on a membership application (requires verified admin session).
 */
export async function updateMembershipApplication(
  id: string,
  updates: { status?: MembershipApplicationStatus; adminNotes?: string | null }
): Promise<MembershipApplicationRecord> {
  await requireVerifiedAdminSession();

  const patch: TablesUpdate<'membership_applications'> = {};
  if (updates.status !== undefined) {
    if (!MEMBERSHIP_APPLICATION_STATUSES.includes(updates.status)) {
      throw new SupabaseServiceError(
        `Invalid membership status: ${updates.status}`,
        { status: 400 }
      );
    }
    patch.status = updates.status;
  }
  if (updates.adminNotes !== undefined) {
    patch.admin_notes = updates.adminNotes?.trim() || null;
  }

  const { data, error } = await supabase
    .from('membership_applications')
    .update(patch)
    .eq('id', id)
    .select(
      'id, name, family_members, age, address, gender, mobile_number, whatsapp_number, marital_status, accepted_christ, home_visit, seasonal_greetings, baptism, status, admin_notes, created_at'
    )
    .single();

  if (error || !data) {
    throw toServiceError(error, 'Failed to update membership application.');
  }

  return mapMembershipRow(data);
}

/**
 * Deletes a membership application by ID (requires verified admin session).
 */
export async function deleteMembershipApplication(id: string): Promise<void> {
  await requireVerifiedAdminSession();

  const { error } = await supabase
    .from('membership_applications')
    .delete()
    .eq('id', id);

  if (error) {
    throw toServiceError(error, 'Failed to delete membership application.');
  }
}
