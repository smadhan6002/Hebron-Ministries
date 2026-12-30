export type WhatsAppFormType =
  | 'prayer_request'
  | 'membership'
  | 'offering'
  | 'enquiry';

interface NotifyRequestBody {
  formType?: WhatsAppFormType;
  referenceId?: string;
  message?: string;
  submittedAt?: string;
}

const DEFAULT_ADMIN_NUMBER = '919962000469';
const MAX_MESSAGE_LENGTH = 3900;
const recentReferenceIds = new Set<string>();
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function sanitizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

function buildClickToChatUrl(adminNumber: string, message: string): string {
  return `https://wa.me/${adminNumber}?text=${encodeURIComponent(message.slice(0, 3500))}`;
}

function splitLongMessage(message: string, referenceId: string): string[] {
  if (message.length <= MAX_MESSAGE_LENGTH) return [message];
  const chunks: string[] = [];
  let remaining = message;
  let part = 1;
  while (remaining.length > 0 && chunks.length < 4) {
    const slice = remaining.slice(0, MAX_MESSAGE_LENGTH - 60);
    chunks.push(`[Ref: ${referenceId} · Part ${part}]\n${slice}`);
    remaining = remaining.slice(MAX_MESSAGE_LENGTH - 60);
    part += 1;
  }
  return chunks;
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(clientKey);
  if (!existing || existing.resetAt < now) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (existing.count >= 12) return false;
  existing.count += 1;
  return true;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ delivered: false, error: 'Method not allowed' });
  }

  const forwarded = String(req.headers?.['x-forwarded-for'] || 'local').split(',')[0].trim();
  if (!checkRateLimit(forwarded)) {
    return res.status(429).json({
      delivered: false,
      status: 'failed',
      error: 'Too many notification requests. Please wait a minute and try again.',
    });
  }

  let body: NotifyRequestBody = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ delivered: false, status: 'failed', error: 'Invalid JSON body.' });
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const referenceId =
    typeof body.referenceId === 'string' && body.referenceId.trim()
      ? body.referenceId.trim().slice(0, 64)
      : `HM-${Date.now()}`;

  if (!message) {
    return res.status(400).json({
      delivered: false,
      status: 'failed',
      error: 'Notification message cannot be empty.',
    });
  }

  const adminNumber = sanitizePhone(process.env.WHATSAPP_ADMIN_NUMBER || DEFAULT_ADMIN_NUMBER);
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en';
  const clickToChatUrl = buildClickToChatUrl(adminNumber, message);

  // Deduplicate identical reference IDs inside the same warm instance
  if (recentReferenceIds.has(referenceId)) {
    return res.status(200).json({
      delivered: true,
      mode: 'deduplicated',
      status: 'sent',
      referenceId,
      clickToChatUrl,
    });
  }

  // Honest fallback when Meta WhatsApp Business Cloud API credentials are not configured
  if (!accessToken || !phoneNumberId) {
    return res.status(200).json({
      delivered: false,
      mode: 'click-to-chat',
      status: 'pending',
      referenceId,
      clickToChatUrl,
      reason:
        'WhatsApp Business Cloud API credentials are not configured on the server. Use Click-to-Chat to send manually.',
    });
  }

  const parts = splitLongMessage(message, referenceId);
  const endpoint = `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`;

  try {
    let lastMessageId: string | undefined;

    for (const part of parts) {
      const payload = templateName
        ? {
            messaging_product: 'whatsapp',
            to: adminNumber,
            type: 'template',
            template: {
              name: templateName,
              language: { code: templateLanguage },
              components: [
                {
                  type: 'body',
                  parameters: [{ type: 'text', text: part.slice(0, 1024) }],
                },
              ],
            },
          }
        : {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: adminNumber,
            type: 'text',
            text: { preview_url: false, body: part },
          };

      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const apiJson = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        const apiError =
          (apiJson as any)?.error?.message || `WhatsApp Cloud API returned HTTP ${apiRes.status}`;
        return res.status(502).json({
          delivered: false,
          mode: 'click-to-chat',
          status: 'failed',
          referenceId,
          clickToChatUrl,
          error: apiError,
        });
      }

      lastMessageId = (apiJson as any)?.messages?.[0]?.id;
    }

    recentReferenceIds.add(referenceId);
    if (recentReferenceIds.size > 500) {
      const first = recentReferenceIds.values().next().value;
      if (first) recentReferenceIds.delete(first);
    }

    return res.status(200).json({
      delivered: true,
      mode: 'cloud-api',
      status: 'sent',
      referenceId,
      messageId: lastMessageId,
      clickToChatUrl,
    });
  } catch (err) {
    return res.status(502).json({
      delivered: false,
      mode: 'click-to-chat',
      status: 'failed',
      referenceId,
      clickToChatUrl,
      error: err instanceof Error ? err.message : 'Network error calling WhatsApp Cloud API.',
    });
  }
}
