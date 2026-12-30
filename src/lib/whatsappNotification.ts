export const ADMIN_WHATSAPP_NUMBER = '919962000469';
export const ADMIN_WHATSAPP_DISPLAY = '+91 99620 00469';

export type WhatsAppFormType =
  | 'prayer_request'
  | 'membership'
  | 'offering'
  | 'enquiry';

export type WhatsAppDeliveryStatus = 'sent' | 'pending' | 'failed';

export interface WhatsAppNotifyResult {
  delivered: boolean;
  mode: 'cloud-api' | 'click-to-chat' | 'deduplicated';
  status: WhatsAppDeliveryStatus;
  referenceId: string;
  clickToChatUrl: string;
  message: string;
  messageId?: string;
  reason?: string;
  error?: string;
}

export function createSubmissionRef(prefix: string): string {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(2, 14);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${stamp}-${rand}`;
}

export function formatSubmissionTimestamp(date = new Date()): string {
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function val(raw?: string | number | boolean | null, fallback = 'Not Provided'): string {
  if (raw === undefined || raw === null) return fallback;
  if (typeof raw === 'boolean') return raw ? 'Yes' : 'No';
  const s = String(raw).trim();
  return s || fallback;
}

export function buildWhatsAppClickToChatUrl(message: string): string {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Directly opens WhatsApp with the admin number (+91 99620 00469) and
 * prefilled encoded message. Using window.location.assign avoids async
 * popup blockers on mobile Safari / Chrome and opens WhatsApp Web or app.
 */
export function openDirectWhatsApp(message: string): string {
  const url = buildWhatsAppClickToChatUrl(message);
  window.location.assign(url);
  return url;
}

export function formatOfferingWhatsApp(input: {
  referenceId: string;
  donorName?: string;
  mobile?: string;
  email?: string;
  amount?: string;
  purpose?: string;
  paymentMethod?: string;
  transactionRef?: string;
  paymentDate?: string;
  message?: string;
  submittedAt?: string;
}): string {
  const ts = input.submittedAt || formatSubmissionTimestamp();
  const lines = [
    'NEW OFFERING SUBMISSION',
    '',
    'Hebron Ministries',
    `Reference ID: ${input.referenceId}`,
    '',
    'Donor Details:',
    `Name: ${val(input.donorName)}`,
    `Mobile: ${val(input.mobile)}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    '',
    'Offering Details:',
    `Amount: ${input.amount?.trim() ? `₹${input.amount.trim()}` : 'Not Provided'}`,
    `Purpose: ${val(input.purpose, 'Tithe & Offering')}`,
    `Payment Method: ${val(input.paymentMethod)}`,
    `Transaction Reference: ${val(input.transactionRef)}`,
    ...(input.paymentDate?.trim() ? [`Payment Date: ${input.paymentDate.trim()}`] : []),
    ...(input.message?.trim() ? ['', `Additional Message:\n${input.message.trim()}`] : []),
    '',
    `Submitted On: ${ts}`,
    '',
    'Source: Hebron Ministries Website',
  ];
  return lines.join('\n');
}

export function formatMembershipWhatsApp(input: {
  referenceId: string;
  fullName: string;
  date?: string;
  age?: string;
  gender?: string;
  familyMembers?: string;
  mobile: string;
  whatsapp?: string;
  email?: string;
  address: string;
  maritalStatus?: string;
  acceptedChrist?: string;
  homeVisit?: string;
  seasonalGreetings?: string;
  baptism?: string;
  branch?: string;
  submittedAt?: string;
}): string {
  const ts = input.submittedAt || formatSubmissionTimestamp();
  const lines = [
    'NEW MEMBERSHIP REGISTRATION',
    '',
    'Hebron Ministries',
    `Reference ID: ${input.referenceId}`,
    '',
    'Personal Information:',
    `Name: ${val(input.fullName)}`,
    ...(input.date?.trim() ? [`Date: ${input.date.trim()}`] : []),
    ...(input.age?.trim() ? [`Age: ${input.age.trim()}`] : []),
    `Gender: ${val(input.gender)}`,
    ...(input.familyMembers?.trim() ? [`Family Members: ${input.familyMembers.trim()}`] : []),
    ...(input.maritalStatus?.trim() ? [`Marital Status: ${input.maritalStatus.trim()}`] : []),
    '',
    'Contact Information:',
    `Mobile: ${val(input.mobile)}`,
    `WhatsApp: ${val(input.whatsapp)}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    '',
    'Address:',
    val(input.address),
    '',
    'Membership Details:',
    `Accepted Christ: ${val(input.acceptedChrist)}`,
    `Baptism: ${val(input.baptism)}`,
    `Home Visit: ${val(input.homeVisit)}`,
    `Seasonal Greetings: ${val(input.seasonalGreetings)}`,
    ...(input.branch?.trim() ? [`Branch: ${input.branch.trim()}`] : []),
    '',
    `Submitted On: ${ts}`,
    '',
    'Source: Hebron Ministries Website',
  ];
  return lines.join('\n');
}

export function formatPrayerRequestWhatsApp(input: {
  referenceId: string;
  name: string;
  mobile: string;
  email?: string;
  category?: string;
  requestText: string;
  consentToContact?: boolean;
  submittedAt?: string;
}): string {
  const ts = input.submittedAt || formatSubmissionTimestamp();
  const lines = [
    'NEW PRAYER REQUEST',
    '',
    'Hebron Ministries',
    `Reference ID: ${input.referenceId}`,
    '',
    'Personal Details:',
    `Name: ${val(input.name)}`,
    `Mobile: ${val(input.mobile)}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    `Consent to Contact: ${val(input.consentToContact)}`,
    '',
    'Prayer Request Category:',
    val(input.category, 'General Prayer Request'),
    '',
    'Prayer Request:',
    input.requestText.trim(),
    '',
    `Submitted On: ${ts}`,
    '',
    'Source: Hebron Ministries Website',
  ];
  return lines.join('\n');
}

export function formatEnquiryWhatsApp(input: {
  referenceId: string;
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  category?: string;
  message: string;
  submittedAt?: string;
}): string {
  const ts = input.submittedAt || formatSubmissionTimestamp();
  const lines = [
    'NEW WEBSITE ENQUIRY',
    '',
    'Hebron Ministries',
    `Reference ID: ${input.referenceId}`,
    '',
    'Contact Details:',
    `Name: ${val(input.name)}`,
    `Mobile: ${val(input.mobile)}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    '',
    'Enquiry Details:',
    `Subject: ${val(input.subject)}`,
    `Category: ${val(input.category, 'General Enquiry')}`,
    '',
    'Message:',
    input.message.trim(),
    '',
    `Submitted On: ${ts}`,
    '',
    'Source: Hebron Ministries Website',
  ];
  return lines.join('\n');
}

export async function sendWhatsAppNotification(input: {
  formType: WhatsAppFormType;
  referenceId: string;
  message: string;
  submittedAt?: string;
}): Promise<WhatsAppNotifyResult> {
  const clickToChatUrl = buildWhatsAppClickToChatUrl(input.message);
  try {
    const res = await fetch('/api/whatsapp-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    return {
      delivered: Boolean(data.delivered),
      mode: data.mode || 'click-to-chat',
      status: data.status || (data.delivered ? 'sent' : 'failed'),
      referenceId: input.referenceId,
      clickToChatUrl: data.clickToChatUrl || clickToChatUrl,
      message: input.message,
      messageId: data.messageId,
      reason: data.reason,
      error: data.error,
    };
  } catch (err) {
    return {
      delivered: false,
      mode: 'click-to-chat',
      status: 'failed',
      referenceId: input.referenceId,
      clickToChatUrl,
      message: input.message,
      error: err instanceof Error ? err.message : 'Unable to reach notification service.',
    };
  }
}
