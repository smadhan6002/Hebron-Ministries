import { supabase, SupabaseServiceError } from '../lib/supabase';
import { requireVerifiedAdminSession } from './authService';

export type OfferingStatus = 'new' | 'verified' | 'completed' | 'cancelled';
export type MagazineOrderStatus = 'New' | 'Contacted' | 'Completed' | 'Cancelled';

export interface OfferingSubmissionInput {
  donorName: string;
  mobileNumber: string;
  amount?: number | null;
  paymentMethod: string;
  transactionReference?: string;
  purpose?: string;
  notes?: string;
}

export interface OfferingSubmissionRecord extends OfferingSubmissionInput {
  id: string;
  status: OfferingStatus;
  adminNotes: string | null;
  createdAt: string;
}

export interface MagazineOrderInput {
  customerName: string;
  mobileNumber: string;
  copies: number;
}

export interface MagazineOrderRecord extends MagazineOrderInput {
  id: string;
  status: MagazineOrderStatus;
  createdAt: string;
}

const PAGE_SIZE = 500;

function mapOfferingRow(row: any): OfferingSubmissionRecord {
  return {
    id: row.id,
    donorName: row.donor_name,
    mobileNumber: row.mobile_number,
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : null,
    paymentMethod: row.payment_method || 'UPI QR',
    transactionReference: row.transaction_reference ?? undefined,
    purpose: row.purpose ?? undefined,
    notes: row.notes ?? undefined,
    status: (row.status || 'new') as OfferingStatus,
    adminNotes: row.admin_notes ?? null,
    createdAt: row.created_at,
  };
}

function mapMagazineOrderRow(row: any): MagazineOrderRecord {
  return {
    id: row.id,
    customerName: row.customer_name,
    mobileNumber: row.mobile_number,
    copies: Number(row.copies_count) || 1,
    status: (row.status || 'New') as MagazineOrderStatus,
    createdAt: row.created_at,
  };
}

function toFriendlyError(err: any, fallback: string, migrationHint?: string): SupabaseServiceError {
  if (err?.code === 'PGRST205' || err?.message?.includes('schema cache')) {
    return new SupabaseServiceError(
      `Database table is not created yet. Please run ${
        migrationHint || 'supabase/migrations/20261231_offerings_and_magazine_orders.sql'
      } in Supabase SQL Editor.`,
      { status: 404, code: err.code }
    );
  }
  return new SupabaseServiceError(err?.message || fallback, {
    status: err?.status || 500,
    code: err?.code,
  });
}

// ============================================================================
// Offering Submissions
// ============================================================================

export async function submitOfferingSubmission(input: OfferingSubmissionInput): Promise<void> {
  const donorName = input.donorName.trim();
  const mobileNumber = input.mobileNumber.trim();
  if (!donorName) {
    throw new SupabaseServiceError('Please enter your name.', { status: 400 });
  }
  if (mobileNumber.replace(/\D/g, '').length < 7) {
    throw new SupabaseServiceError('Please enter a valid mobile number.', { status: 400 });
  }

  const { error } = await (supabase as any).from('offering_submissions').insert({
    donor_name: donorName,
    mobile_number: mobileNumber,
    amount: input.amount ?? null,
    payment_method: input.paymentMethod || 'UPI QR',
    transaction_reference: input.transactionReference?.trim() || null,
    purpose: input.purpose?.trim() || 'Tithe & Offering',
    notes: input.notes?.trim() || null,
  });

  if (error) {
    throw toFriendlyError(error, 'Unable to save offering details right now.');
  }
}

export async function fetchAllOfferingSubmissions(): Promise<OfferingSubmissionRecord[]> {
  await requireVerifiedAdminSession();
  const all: OfferingSubmissionRecord[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await (supabase as any)
      .from('offering_submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw toFriendlyError(error, 'Unable to load offering submissions.');
    }
    const batch = (data ?? []).map(mapOfferingRow);
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return all;
}

export async function updateOfferingSubmission(
  id: string,
  patch: { status?: OfferingStatus; adminNotes?: string | null }
): Promise<OfferingSubmissionRecord> {
  await requireVerifiedAdminSession();
  const payload: Record<string, unknown> = {};
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.adminNotes !== undefined) payload.admin_notes = patch.adminNotes;

  const { data, error } = await (supabase as any)
    .from('offering_submissions')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw toFriendlyError(error, 'Unable to update offering submission.');
  }
  return mapOfferingRow(data);
}

export async function deleteOfferingSubmission(id: string): Promise<void> {
  await requireVerifiedAdminSession();
  const { error } = await (supabase as any).from('offering_submissions').delete().eq('id', id);
  if (error) {
    throw toFriendlyError(error, 'Unable to delete offering submission.');
  }
}

// ============================================================================
// Magazine Orders
// ============================================================================

export async function submitMagazineOrder(input: MagazineOrderInput): Promise<void> {
  const customerName = input.customerName.trim();
  const mobileNumber = input.mobileNumber.trim();
  const copies = Math.floor(Number(input.copies));

  if (!customerName) {
    throw new SupabaseServiceError('Please enter your full name.', { status: 400 });
  }
  if (mobileNumber.replace(/\D/g, '').length < 7) {
    throw new SupabaseServiceError('Please enter a valid mobile number.', { status: 400 });
  }
  if (!Number.isInteger(copies) || copies < 1) {
    throw new SupabaseServiceError('Number of copies must be a positive whole number.', {
      status: 400,
    });
  }

  const { error } = await (supabase as any).from('magazine_orders').insert({
    customer_name: customerName,
    mobile_number: mobileNumber,
    copies_count: copies,
    status: 'New',
  });

  if (error) {
    throw toFriendlyError(
      error,
      'Unable to submit magazine order right now.',
      'supabase/migrations/20261231_create_magazine_orders.sql'
    );
  }
}

export async function fetchAllMagazineOrders(): Promise<MagazineOrderRecord[]> {
  await requireVerifiedAdminSession();
  const all: MagazineOrderRecord[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await (supabase as any)
      .from('magazine_orders')
      .select('id, customer_name, mobile_number, copies_count, status, created_at')
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw toFriendlyError(
        error,
        'Unable to load magazine orders.',
        'supabase/migrations/20261231_create_magazine_orders.sql'
      );
    }
    const batch = (data ?? []).map(mapMagazineOrderRow);
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return all;
}

export async function updateMagazineOrder(
  id: string,
  patch: { status?: MagazineOrderStatus }
): Promise<MagazineOrderRecord> {
  await requireVerifiedAdminSession();
  const payload: Record<string, unknown> = {};
  if (patch.status !== undefined) payload.status = patch.status;

  const { data, error } = await (supabase as any)
    .from('magazine_orders')
    .update(payload)
    .eq('id', id)
    .select('id, customer_name, mobile_number, copies_count, status, created_at')
    .single();

  if (error || !data) {
    throw toFriendlyError(
      error,
      'Unable to update magazine order.',
      'supabase/migrations/20261231_create_magazine_orders.sql'
    );
  }
  return mapMagazineOrderRow(data);
}

export async function deleteMagazineOrder(id: string): Promise<void> {
  await requireVerifiedAdminSession();
  const { error } = await (supabase as any).from('magazine_orders').delete().eq('id', id);
  if (error) {
    throw toFriendlyError(
      error,
      'Unable to delete magazine order.',
      'supabase/migrations/20261231_create_magazine_orders.sql'
    );
  }
}
