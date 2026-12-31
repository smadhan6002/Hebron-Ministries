import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  HandHeart,
  Info,
  Landmark,
  Phone,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { CHURCH_INFO } from '../data/churchData';
import {
  createSubmissionRef,
  formatOfferingWhatsApp,
  formatSubmissionTimestamp,
  openDirectWhatsApp,
} from '../lib/whatsappNotification';
import { submitOfferingSubmission } from '../services/ordersAndOfferingsService';
import { GoldRule, Reveal } from './Reveal';

const OFFERING_BANNER_SRC = '/images/hebron-offering-banner.jpg';
const OFFICIAL_UPI_QR_SRC = '/images/hebron-upi-qr.jpg';

const UPI_PAYMENT_DETAILS = {
  recipientName: 'Edison KB',
  upiId: 'rev.edison@oksbi',
  mobileNumber: '9841082644',
} as const;

const UPI_PAYMENT_INTENT_URI = `upi://pay?pa=${encodeURIComponent(
  UPI_PAYMENT_DETAILS.upiId
)}&pn=${encodeURIComponent(UPI_PAYMENT_DETAILS.recipientName)}&cu=INR`;

/**
 * Verified Hebron Mission Trust bank details for direct NEFT / IMPS / Bank Transfer.
 * Do not modify any digit or spelling.
 */
const TRUST_BANK_DETAILS = {
  accountName: 'Hebron Mission Trust',
  accountNumber: '352101010030113',
  ifscCode: 'UBIN0535214',
  branch: 'Thyagaraja Nagar',
} as const;

type CopyKey =
  | 'upi-id'
  | 'upi-mobile'
  | 'bank-name'
  | 'bank-number'
  | 'bank-ifsc'
  | 'bank-branch'
  | 'bank-all'
  | 'record-summary';

type OfferingMethodChoice = 'UPI QR' | 'UPI Mobile' | 'Bank Transfer';

async function copyStringToClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback below.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function OfferingSection() {
  const { t } = useLanguage();
  const { siteSettings } = useChurchContent();
  const { navigateTo } = useNavigation();

  const [bannerLoadFailed, setBannerLoadFailed] = useState(false);
  const [qrLoadFailed, setQrLoadFailed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string>('');
  const [copyError, setCopyError] = useState<string>('');

  // Method B client confirmation before launching UPI intent
  const [showUpiConfirm, setShowUpiConfirm] = useState(false);
  const [upiConfirmedByUser, setUpiConfirmedByUser] = useState(false);

  // Section 3 post-transfer record helper (no fake payment verification or unbacked submission)
  const [showRecordHelper, setShowRecordHelper] = useState(false);
  const [recordName, setRecordName] = useState('');
  const [recordMobile, setRecordMobile] = useState('');
  const [recordAmount, setRecordAmount] = useState('');
  const [recordMethod, setRecordMethod] = useState<OfferingMethodChoice>('UPI QR');
  const [recordReference, setRecordReference] = useState('');
  const [offeringWaSending, setOfferingWaSending] = useState(false);
  const [offeringError, setOfferingError] = useState('');
  const [offeringSavedNotice, setOfferingSavedNotice] = useState('');

  const timerRef = useRef<number | null>(null);

  const phoneDisplay = siteSettings.phoneDisplay || CHURCH_INFO.address.phoneDisplay;
  const phoneHref = siteSettings.phoneDisplay
    ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
    : CHURCH_INFO.address.phoneHref;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (key: CopyKey, value: string, message: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setCopyError('');

    const ok = await copyStringToClipboard(value);
    if (!ok) {
      setCopiedKey(null);
      setCopyFeedback('');
      setCopyError(
        t(
          'Unable to copy automatically. Please copy the details manually.',
          'தானாக நகலெடுக்க முடியவில்லை. தயவுசெய்து விவரங்களைக் கையால் நகலெடுக்கவும்.'
        )
      );
      return;
    }

    setCopiedKey(key);
    setCopyFeedback(message);
    timerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      setCopyFeedback('');
    }, 2800);
  };

  const handleCopyAllBankDetails = () => {
    const summary = [
      `Account Name: ${TRUST_BANK_DETAILS.accountName}`,
      `Account Number: ${TRUST_BANK_DETAILS.accountNumber}`,
      `IFSC Code: ${TRUST_BANK_DETAILS.ifscCode}`,
      `Branch: ${TRUST_BANK_DETAILS.branch}`,
    ].join('\n');

    void handleCopy(
      'bank-all',
      summary,
      t(
        'All bank details copied to clipboard.',
        'அனைத்து வங்கி விவரங்களும் நகலெடுக்கப்பட்டன.'
      )
    );
  };

  const handleCopyRecordSummary = () => {
    const lines = [
      'Hebron Castle Church — Offering Record',
      `Name: ${recordName.trim() || '-'}`,
      `Mobile Number: ${recordMobile.trim() || '-'}`,
      `Offering Amount: ${recordAmount.trim() || '-'}`,
      `Payment Method: ${recordMethod}`,
      `Transaction Reference: ${recordReference.trim() || '-'}`,
    ];

    void handleCopy(
      'record-summary',
      lines.join('\n'),
      t(
        'Reference summary copied to clipboard. Share it with the church office if a receipt is needed.',
        'பரிவர்த்தனைக் குறிப்பு நகலெடுக்கப்பட்டது. ரசீது தேவைப்பட்டால் திருச்சபை அலுவலகத்துடன் பகிரவும்.'
      )
    );
  };

  const renderCopyBadge = (key: CopyKey) => {
    if (copiedKey === key) {
      return (
        <>
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('Copied!', 'நகலெடுக்கப்பட்டது!')}</span>
        </>
      );
    }
    return (
      <>
        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t('Copy', 'நகலெடு')}</span>
      </>
    );
  };

  return (
    <section
      id="offering"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <Reveal>
          <div className="text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Tithes, Offerings & Kingdom Support', 'தசமபாகம் & காணிக்கைகள்')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] sm:text-4xl dark:text-white">
              {siteSettings.offeringHeading ||
                t('Tithe & Offering', 'தசமபாகம் & காணிக்கை')}
            </h1>
            <GoldRule className="mx-auto mt-4" />
            <p className="mx-auto mt-4 max-w-2xl font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {siteSettings.offeringIntro ||
                t(
                  'Support the worship, literature, and outreach ministries of Hebron Castle Church through UPI QR, UPI Mobile Number, or Direct Bank Transfer to Hebron Mission Trust.',
                  'UPI QR குறியீடு, UPI கைபேசி எண் அல்லது Hebron Mission Trust நேரடி வங்கி பரிமாற்றம் மூலம் எபிரோன் கோட்டை திருச்சபையின் ஊழியங்களுக்கு உங்கள் தசமபாகத்தையும் காணிக்கையையும் செலுத்தலாம்.'
                )}
            </p>
          </div>
        </Reveal>

        {/* Tithe & Offering Banner */}
        <Reveal delay={0.03} className="mt-8">
          {!bannerLoadFailed ? (
            <div className="overflow-hidden rounded-3xl border border-[#1D4E89]/15 bg-[#10234F] shadow-md dark:border-[#E5B52E]/25">
              <img
                src={OFFERING_BANNER_SRC}
                alt={t(
                  'Hebron Castle Church Tithe and Offering Banner',
                  'எபிரோன் கோட்டை திருச்சபை தசமபாகம் & காணிக்கை பேனர்'
                )}
                className="block max-h-[360px] w-full object-contain"
                loading="eager"
                decoding="async"
                onError={() => setBannerLoadFailed(true)}
              />
            </div>
          ) : (
            <div className="rounded-3xl border border-[#E5B52E]/30 bg-gradient-to-r from-[#10234F] via-[#1D4E89] to-[#10234F] px-6 py-6 text-center text-white shadow-sm sm:px-8">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#E5B52E] uppercase">
                {t('Hebron Castle Church · Chennai', 'எபிரோன் கோட்டை திருச்சபை · சென்னை')}
              </p>
              <p className="mt-1.5 font-tamil font-display text-lg font-semibold text-white sm:text-xl">
                {t(
                  'Tithe & Offering — Verified Direct Giving Methods',
                  'தசமபாகம் & காணிக்கை — சரிபார்க்கப்பட்ட நேரடி செலுத்தும் வழிகள்'
                )}
              </p>
            </div>
          )}
        </Reveal>

        {/* Global live copy status bar */}
        {(copyFeedback || copyError) && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex justify-center"
          >
            {copyFeedback ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 font-tamil text-xs font-semibold text-emerald-900 shadow-xs dark:border-[#E5B52E]/40 dark:bg-[#172B4D] dark:text-[#E5B52E]">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copyFeedback}</span>
              </p>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 font-tamil text-xs font-semibold text-amber-900">
                <span>{copyError}</span>
              </p>
            )}
          </div>
        )}

        {/* Top Row: Method A (UPI QR Code) + Method B (UPI Mobile Number) */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Method A – UPI QR Code Payment */}
          <Reveal delay={0.05} className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4E89] px-3 py-1 font-tamil text-[11px] font-semibold tracking-wide text-white uppercase dark:bg-[#E5B52E] dark:text-[#10234F]">
                    {t('Method A · UPI QR Code', 'முறை A · UPI QR குறியீடு')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-tamil text-xs font-medium text-emerald-700 dark:text-[#E5B52E]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{t('Original Church QR', 'அசல் QR குறியீடு')}</span>
                  </span>
                </div>

                <h2 className="mt-4 font-tamil font-display text-2xl font-bold text-[#10234F] dark:text-white">
                  {t('UPI QR Code Payment', 'UPI QR குறியீடு மூலம் செலுத்த')}
                </h2>

                <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(
                    'Scan the QR code using Google Pay, PhonePe, Paytm or any supported UPI application.',
                    'Google Pay, PhonePe, Paytm அல்லது ஆதரிக்கப்படும் எந்த UPI செயலியையும் பயன்படுத்தி QR குறியீட்டை ஸ்கேன் செய்யவும்.'
                  )}
                </p>

                {/* Original Uncropped QR Image */}
                <div className="mt-6 flex flex-col items-center">
                  {!qrLoadFailed ? (
                    <div className="w-full max-w-[320px] rounded-2xl border border-[#E5B52E]/40 bg-white p-3 shadow-sm sm:max-w-[350px] sm:p-4">
                      <img
                        src={OFFICIAL_UPI_QR_SRC}
                        alt={t(
                          'Official UPI QR code for Edison KB (rev.edison@oksbi)',
                          'Edison KB (rev.edison@oksbi) அதிகாரப்பூர்வ UPI QR குறியீடு'
                        )}
                        className="block h-auto w-full rounded-xl object-contain"
                        loading="eager"
                        decoding="async"
                        onError={() => setQrLoadFailed(true)}
                      />
                    </div>
                  ) : (
                    <div className="w-full max-w-[340px] rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-[#E5B52E]/30 dark:bg-[#10234F]">
                      <p className="font-tamil text-sm font-semibold text-[#10234F] dark:text-white">
                        {t(
                          'UPI QR Image Unavailable',
                          'UPI QR படம் தற்போது கிடைக்கவில்லை'
                        )}
                      </p>
                      <p className="mt-1.5 font-tamil text-xs text-slate-600 dark:text-slate-300">
                        {t(
                          'Please ensure public/images/hebron-upi-qr.jpg is present, or use the UPI ID / Bank Transfer details.',
                          'public/images/hebron-upi-qr.jpg கோப்பு உள்ளதா என்பதை உறுதிப்படுத்தவும் அல்லது UPI ID / வங்கி பரிமாற்றத்தைப் பயன்படுத்தவும்.'
                        )}
                      </p>
                    </div>
                  )}
                </div>

                {/* Recipient Name + UPI ID Metadata */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#1D4E89]/10 bg-white px-4 py-3 dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                    <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-300">
                      {t('UPI Recipient Name', 'UPI பெறுநர் பெயர்')}
                    </p>
                    <p className="mt-1 font-tamil text-base font-bold text-[#10234F] dark:text-white">
                      {UPI_PAYMENT_DETAILS.recipientName}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#1D4E89]/10 bg-white px-4 py-3 dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                    <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-300">
                      {t('UPI ID', 'UPI முகவரி')}
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold break-all text-[#1D4E89] sm:text-base dark:text-[#E5B52E]">
                      {UPI_PAYMENT_DETAILS.upiId}
                    </p>
                  </div>
                </div>
              </div>

              {/* Method A Actions: Copy UPI ID + Download QR */}
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#1D4E89]/10 pt-5 dark:border-[#E5B52E]/20">
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'upi-id',
                      UPI_PAYMENT_DETAILS.upiId,
                      t(
                        'UPI ID copied to clipboard.',
                        'UPI ID நகலெடுக்கப்பட்டது.'
                      )
                    )
                  }
                  aria-label={t('Copy UPI ID', 'UPI ID-ஐ நகலெடு')}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                >
                  {copiedKey === 'upi-id' ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('Copied!', 'நகலெடுக்கப்பட்டது!')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('Copy UPI ID', 'UPI ID நகலெடு')}</span>
                    </>
                  )}
                </button>

                <a
                  href={OFFICIAL_UPI_QR_SRC}
                  download="hebron-upi-qr.jpg"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#1D4E89]/20 bg-white px-5 py-2.5 font-tamil text-xs font-bold text-[#10234F] shadow-xs transition-colors hover:bg-slate-100 dark:border-[#E5B52E]/35 dark:bg-[#10234F] dark:text-white dark:hover:bg-[#0C1B3D]"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('Download QR', 'QR பதிவிறக்கு')}</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Method B – UPI Mobile Number Payment */}
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4E89]/10 px-3 py-1 font-tamil text-[11px] font-semibold tracking-wide text-[#1D4E89] uppercase dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Method B · UPI Mobile Number', 'முறை B · UPI கைபேசி எண்')}</span>
                </span>

                <h2 className="mt-4 font-tamil font-display text-2xl font-bold text-[#10234F] dark:text-white">
                  {t('UPI Mobile Number Payment', 'UPI கைபேசி எண் மூலம் செலுத்த')}
                </h2>

                <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(
                    'Use the verified mobile number below in your UPI app when sending to Edison KB, or open a UPI payment intent after confirming the beneficiary details.',
                    'Edison KB அவர்களுக்கு அனுப்ப உங்கள் UPI செயலியில் கீழே உள்ள சரிபார்க்கப்பட்ட கைபேசி எண்ணைப் பயன்படுத்தலாம் அல்லது பெறுநர் விவரங்களை உறுதிசெய்து UPI செயலியில் செலுத்தலாம்.'
                  )}
                </p>

                {/* Mobile Number Display Card */}
                <div className="mt-6 rounded-2xl border border-[#1D4E89]/15 bg-white p-5 shadow-xs dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-300">
                    {t('UPI Registered Mobile Number', 'UPI பதிவு செய்யப்பட்ட கைபேசி எண்')}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tracking-wider text-[#10234F] sm:text-3xl dark:text-white">
                    {UPI_PAYMENT_DETAILS.mobileNumber}
                  </p>
                  <p className="mt-2 font-tamil text-xs text-slate-600 dark:text-slate-300">
                    {t('Beneficiary:', 'பெறுநர்:')}{' '}
                    <span className="font-semibold text-[#10234F] dark:text-white">
                      {UPI_PAYMENT_DETAILS.recipientName}
                    </span>
                  </p>
                </div>

                {/* Clarification about mobile number vs verified UPI ID */}
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#1D4E89]/10 bg-white/80 px-4 py-3 dark:border-[#E5B52E]/20 dark:bg-[#10234F]/70">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <p className="font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'When using Pay using UPI, payment intents route to the verified UPI ID rev.edison@oksbi (Edison KB) rather than treating the mobile number as a standalone UPI ID.',
                      'Pay using UPI பொத்தானைப் பயன்படுத்தும்போது, கைபேசி எண்ணை நேரடி UPI ID ஆகக் கருதாமல் சரிபார்க்கப்பட்ட rev.edison@oksbi (Edison KB) முகவரிக்கே பரிவர்த்தனை திறக்கப்படும்.'
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#1D4E89]/10 pt-5 dark:border-[#E5B52E]/20">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        'upi-mobile',
                        UPI_PAYMENT_DETAILS.mobileNumber,
                        t(
                          'Mobile number 9841082644 copied to clipboard.',
                          'கைபேசி எண் 9841082644 நகலெடுக்கப்பட்டது.'
                        )
                      )
                    }
                    aria-label={t('Copy Number', 'கைபேசி எண்ணை நகலெடு')}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#1D4E89]/20 bg-white px-4 py-2.5 font-tamil text-xs font-bold text-[#10234F] shadow-xs transition-colors hover:bg-slate-100 dark:border-[#E5B52E]/35 dark:bg-[#10234F] dark:text-white dark:hover:bg-[#0C1B3D]"
                  >
                    {copiedKey === 'upi-mobile' ? (
                      <>
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('Copied!', 'நகலெடுக்கப்பட்டது!')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('Copy Number', 'எண்ணை நகலெடு')}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUpiConfirm((prev) => !prev);
                      setUpiConfirmedByUser(false);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-4 py-2.5 font-tamil text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                  >
                    <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('Pay using UPI', 'UPI மூலம் செலுத்த')}</span>
                  </button>
                </div>

                {/* Explicit User Confirmation before opening UPI Intent */}
                {showUpiConfirm && (
                  <div className="rounded-2xl border border-[#1D4E89]/30 bg-white p-4 shadow-xs dark:border-[#E5B52E]/35 dark:bg-[#10234F]">
                    <p className="font-tamil text-xs font-semibold text-[#10234F] dark:text-white">
                      {t(
                        'Confirm Recipient Before Launching UPI App',
                        'UPI செயலியைத் திறப்பதற்கு முன் பெறுநரை உறுதிப்படுத்தவும்'
                      )}
                    </p>
                    <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 font-tamil text-xs text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={upiConfirmedByUser}
                        onChange={(e) => setUpiConfirmedByUser(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1D4E89]"
                      />
                      <span>
                        {t(
                          'I confirm paying recipient Edison KB at verified UPI ID rev.edison@oksbi.',
                          'சரிபார்க்கப்பட்ட UPI ID rev.edison@oksbi வழியாக Edison KB அவர்களுக்குச் செலுத்த உறுதிப்படுத்துகிறேன்.'
                        )}
                      </span>
                    </label>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {upiConfirmedByUser ? (
                        <a
                          href={UPI_PAYMENT_INTENT_URI}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#1D4E89] px-4 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
                        >
                          <span>{t('Open UPI App', 'UPI செயலியைத் திறக்கவும்')}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="inline-flex min-h-[40px] items-center rounded-full bg-slate-100 px-4 py-2 font-tamil text-xs font-medium text-slate-400 dark:bg-white/10 dark:text-slate-400">
                          {t('Tick box above to unlock UPI link', 'மேலே உள்ள பெட்டியைத் தேர்ந்தெடுக்கவும்')}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setShowUpiConfirm(false);
                          setUpiConfirmedByUser(false);
                        }}
                        className="inline-flex min-h-[40px] items-center rounded-full px-3 py-2 font-tamil text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                      >
                        {t('Cancel', 'ரத்து செய்')}
                      </button>
                    </div>

                    <p className="mt-2 font-tamil text-[11px] text-slate-500 dark:text-slate-400">
                      {t(
                        'Note: Direct UPI links open installed UPI apps on supported mobile devices. On desktop, please scan the Method A QR code.',
                        'குறிப்பு: UPI இணைப்புகள் ஆதரிக்கப்படும் கைபேசிகளில் மட்டுமே திறக்கும்; கணினியில் முறை A QR குறியீட்டை ஸ்கேன் செய்யவும்.'
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Method C – Direct Bank Transfer */}
        <Reveal delay={0.12} className="mt-6">
          <div className="rounded-3xl border border-[#E5B52E]/30 bg-gradient-to-br from-[#10234F] via-[#1D4E89] to-[#10234F] p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E5B52E]/40 bg-white/10">
                  <Landmark className="h-6 w-6 text-[#E5B52E]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-[#E5B52E] uppercase">
                    {t('Method C · Direct Bank Transfer', 'முறை C · நேரடி வங்கி பரிமாற்றம்')}
                  </p>
                  <h2 className="mt-0.5 font-tamil font-display text-2xl font-bold text-white">
                    {t('Direct Bank Transfer — Hebron Mission Trust', 'நேரடி வங்கி பரிமாற்றம் — Hebron Mission Trust')}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyAllBankDetails}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#E5B52E] px-5 py-2.5 font-tamil text-xs font-bold text-[#10234F] shadow-sm transition-colors hover:bg-[#D4A017]"
              >
                {copiedKey === 'bank-all' ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('Copied!', 'நகலெடுக்கப்பட்டது!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('Copy All Bank Details', 'அனைத்து வங்கி விவரங்களையும் நகலெடு')}</span>
                  </>
                )}
              </button>
            </div>

            {/* Four Verified Bank Detail Cards with Individual Copy Buttons */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Account Name */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-4">
                <div className="min-w-0">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    {t('Account Name', 'கணக்குப் பெயர்')}
                  </p>
                  <p className="mt-1 font-tamil text-base font-bold break-words text-white sm:text-lg">
                    {TRUST_BANK_DETAILS.accountName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'bank-name',
                      TRUST_BANK_DETAILS.accountName,
                      t('Account Name copied to clipboard.', 'கணக்குப் பெயர் நகலெடுக்கப்பட்டது.')
                    )
                  }
                  aria-label={t('Copy Account Name', 'கணக்குப் பெயரை நகலெடு')}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-2 font-tamil text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {renderCopyBadge('bank-name')}
                </button>
              </div>

              {/* Account Number */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-4">
                <div className="min-w-0">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    {t('Account Number', 'கணக்கு எண்')}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold tracking-wider break-all text-white sm:text-xl">
                    {TRUST_BANK_DETAILS.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'bank-number',
                      TRUST_BANK_DETAILS.accountNumber,
                      t('Account Number copied to clipboard.', 'கணக்கு எண் நகலெடுக்கப்பட்டது.')
                    )
                  }
                  aria-label={t('Copy Account Number', 'கணக்கு எண்ணை நகலெடு')}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-2 font-tamil text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {renderCopyBadge('bank-number')}
                </button>
              </div>

              {/* IFSC Code */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-4">
                <div className="min-w-0">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    {t('IFSC Code', 'IFSC குறியீடு')}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold tracking-wider text-white">
                    {TRUST_BANK_DETAILS.ifscCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'bank-ifsc',
                      TRUST_BANK_DETAILS.ifscCode,
                      t('IFSC Code copied to clipboard.', 'IFSC குறியீடு நகலெடுக்கப்பட்டது.')
                    )
                  }
                  aria-label={t('Copy IFSC Code', 'IFSC குறியீட்டை நகலெடு')}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-2 font-tamil text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {renderCopyBadge('bank-ifsc')}
                </button>
              </div>

              {/* Branch */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-4">
                <div className="min-w-0">
                  <p className="font-tamil text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    {t('Branch', 'கிளை')}
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-tamil text-base font-bold break-words text-white sm:text-lg">
                    <Building2 className="h-4 w-4 shrink-0 text-[#F4B41A]" aria-hidden="true" />
                    <span>{TRUST_BANK_DETAILS.branch}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'bank-branch',
                      TRUST_BANK_DETAILS.branch,
                      t('Branch name copied to clipboard.', 'கிளைப் பெயர் நகலெடுக்கப்பட்டது.')
                    )
                  }
                  aria-label={t('Copy Branch', 'கிளைப் பெயரை நகலெடு')}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-2 font-tamil text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {renderCopyBadge('bank-branch')}
                </button>
              </div>
            </div>

            {/* Direct Bank Transfer Instructions */}
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/6 px-5 py-4">
              <p className="font-tamil text-xs font-semibold tracking-wider text-[#F4B41A] uppercase">
                {t('Bank Transfer Instructions', 'வங்கி பரிமாற்ற வழிமுறைகள்')}
              </p>
              <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-100">
                {t(
                  'You can make your offering directly to Hebron Mission Trust using the bank account details above. Open your banking application, choose NEFT/IMPS or bank transfer, enter the account number and IFSC code, verify the beneficiary name and complete your payment.',
                  'மேலே உள்ள வங்கிக் கணக்கு விவரங்களைப் பயன்படுத்தி Hebron Mission Trust கணக்கிற்கு உங்கள் காணிக்கையை நேரடியாகச் செலுத்தலாம். உங்கள் வங்கிச் செயலியைத் திறந்து, NEFT/IMPS அல்லது வங்கி பரிமாற்றத்தைத் தேர்ந்தெடுத்து, கணக்கு எண் மற்றும் IFSC குறியீட்டை உள்ளிட்டு, பெறுநர் பெயரைச் சரிபார்த்துப் பணத்தைச் செலுத்தவும்.'
                )}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Section 3 – Payment Confirmation Notice & Optional "I Have Made My Offering" Record Helper */}
        <Reveal delay={0.14} className="mt-8">
          <div className="rounded-3xl border border-[#E5B52E]/40 bg-[#F5F7FA] p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/30 dark:bg-[#172B4D]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-tamil font-display text-lg font-bold text-[#10234F] dark:text-white">
                    {t('Payment Record Notice', 'பரிவர்த்தனைக் குறிப்பு அறிவிப்பு')}
                  </h2>
                  <p className="mt-1 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {t(
                      'After completing your offering, please keep your transaction reference number or payment screenshot for your records.',
                      'உங்கள் காணிக்கையைச் செலுத்திய பிறகு, தயவுசெய்து பரிவர்த்தனைக் குறிப்பு எண் (Transaction Reference Number) அல்லது கட்டண ஸ்கிரீன்ஷாட்டை உங்கள் பதிவிற்காகப் பாதுகாப்பாக வைத்திருங்கள்.'
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRecordHelper((prev) => !prev)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-[#1D4E89]/25 bg-white px-5 py-2.5 font-tamil text-xs font-bold text-[#1D4E89] shadow-xs transition-colors hover:bg-slate-50 dark:border-[#E5B52E]/35 dark:bg-[#10234F] dark:text-[#E5B52E] dark:hover:bg-[#0C1B3D]"
              >
                {t('I Have Made My Offering', 'நான் காணிக்கை செலுத்திவிட்டேன்')}
              </button>
            </div>

            {showRecordHelper && (
              <div className="mt-6 border-t border-slate-200/80 pt-6 dark:border-[#E5B52E]/20">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-[#E5B52E]/20 dark:bg-[#10234F] dark:text-slate-300">
                  <strong className="font-semibold text-[#10234F] dark:text-white">
                    {t('No Automatic Verification:', 'தானியங்கி சரிபார்ப்பு இல்லை:')}
                  </strong>{' '}
                  {t(
                    'This website does not verify bank or UPI transactions automatically and does not store payment screenshots online without a dedicated receipt storage bucket. If you need church office acknowledgement, prepare your details below and share them with our office directly.',
                    'இந்த இணையதளம் வங்கி அல்லது UPI பரிவர்த்தனைகளைத் தானாகச் சரிபார்க்காது; தனிப்பட்ட ஸ்கிரீன்ஷாட்டுகளை இணையத்தில் சேமிக்காது. திருச்சபை அலுவலக ஒப்புகை தேவைப்பட்டால் கீழே உள்ள விவரங்களைத் தயாரித்து அலுவலகத்துடன் நேரடியாகப் பகிரவும்.'
                  )}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label
                      htmlFor="offering-rec-name"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Name', 'பெயர்')}
                    </label>
                    <input
                      id="offering-rec-name"
                      type="text"
                      value={recordName}
                      onChange={(e) => setRecordName(e.target.value)}
                      placeholder={t('Your name', 'உங்கள் பெயர்')}
                      className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="offering-rec-mobile"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Mobile Number', 'கைபேசி எண்')}
                    </label>
                    <input
                      id="offering-rec-mobile"
                      type="tel"
                      value={recordMobile}
                      onChange={(e) => setRecordMobile(e.target.value)}
                      placeholder={t('Your mobile number', 'உங்கள் கைபேசி எண்')}
                      className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="offering-rec-amount"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Offering Amount', 'காணிக்கைத் தொகை')}
                    </label>
                    <input
                      id="offering-rec-amount"
                      type="text"
                      value={recordAmount}
                      onChange={(e) => setRecordAmount(e.target.value)}
                      placeholder={t('e.g. Rs. 1000', 'உ.ம். ரூ. 1000')}
                      className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="offering-rec-method"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Payment Method', 'செலுத்திய முறை')}
                    </label>
                    <select
                      id="offering-rec-method"
                      value={recordMethod}
                      onChange={(e) => setRecordMethod(e.target.value as OfferingMethodChoice)}
                      className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-white"
                    >
                      <option value="UPI QR">{t('UPI QR', 'UPI QR')}</option>
                      <option value="UPI Mobile">{t('UPI Mobile', 'UPI கைபேசி எண்')}</option>
                      <option value="Bank Transfer">{t('Bank Transfer', 'வங்கி பரிமாற்றம்')}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="offering-rec-ref"
                      className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t('Transaction Reference Number', 'பரிவர்த்தனைக் குறிப்பு எண்')}
                    </label>
                    <input
                      id="offering-rec-ref"
                      type="text"
                      value={recordReference}
                      onChange={(e) => setRecordReference(e.target.value)}
                      placeholder={t('UTR / UPI Reference ID', 'UTR / UPI குறிப்பு எண்')}
                      className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-tamil text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-white"
                    />
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/80 px-4 py-3 text-xs text-slate-600 dark:border-[#E5B52E]/25 dark:bg-[#10234F]/70 dark:text-slate-300">
                  {t(
                    'Optional Payment Screenshot: Attach your payment screenshot directly when contacting the church office — online screenshot storage is disabled to protect your personal transaction details.',
                    'விருப்ப கட்டண ஸ்கிரீன்ஷாட்: உங்கள் தனிப்பட்ட பரிவர்த்தனை விவரங்களைப் பாதுகாக்க இணையத்தில் ஸ்கிரீன்ஷாட் பதிவேற்றம் முடக்கப்பட்டுள்ளது; திருச்சபை அலுவலகத்தைத் தொடர்பு கொள்ளும்போது நேரடியாகப் பகிரவும்.'
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={offeringWaSending}
                    onClick={async () => {
                      if (offeringWaSending) return;
                      setOfferingError('');
                      setOfferingSavedNotice('');
                      if (!recordName.trim()) {
                        setOfferingError(t('Please enter your name.', 'உங்கள் பெயரை உள்ளிடவும்.'));
                        return;
                      }
                      if (recordMobile.replace(/\D/g, '').length < 7) {
                        setOfferingError(t('Please enter a valid mobile number.', 'சரியான கைபேசி எண்ணை உள்ளிடவும்.'));
                        return;
                      }
                      setOfferingWaSending(true);
                      try {
                        const parsedAmount = recordAmount.trim() ? Number(recordAmount.trim()) : null;
                        await submitOfferingSubmission({
                          donorName: recordName,
                          mobileNumber: recordMobile,
                          amount: parsedAmount !== null && Number.isFinite(parsedAmount) ? parsedAmount : null,
                          paymentMethod: recordMethod,
                          transactionReference: recordReference,
                          purpose: 'Tithe & Offering',
                        });
                        setOfferingSavedNotice(
                          t('Offering details saved. Opening WhatsApp...', 'காணிக்கை விவரம் சேமிக்கப்பட்டது. வாட்ஸ்அப் திறக்கிறது...')
                        );
                        const refId = createSubmissionRef('OFF');
                        const submittedAt = formatSubmissionTimestamp();
                        const message = formatOfferingWhatsApp({
                          referenceId: refId,
                          donorName: recordName,
                          mobile: recordMobile,
                          amount: recordAmount,
                          paymentMethod: recordMethod,
                          transactionRef: recordReference,
                          submittedAt,
                        });
                        openDirectWhatsApp(message);
                      } catch (err) {
                        setOfferingError(
                          err instanceof Error
                            ? err.message
                            : t('Could not save offering details. Please try again.', 'காணிக்கை விவரங்களைச் சேமிக்க முடியவில்லை.')
                        );
                      } finally {
                        setOfferingWaSending(false);
                      }
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <span>
                      {offeringWaSending
                        ? t('Saving & Opening WhatsApp...', 'சேமிக்கிறது...')
                        : t('Submit & Open WhatsApp', 'சமர்ப்பித்து வாட்ஸ்அப்பில் அனுப்பு')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyRecordSummary}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
                  >
                    {copiedKey === 'record-summary' ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t('Copied!', 'நகலெடுக்கப்பட்டது!')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t('Copy Reference Summary', 'பரிவர்த்தனை விவரம் நகலெடு')}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={phoneHref}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2 font-tamil text-xs font-bold text-[#10234F] transition-colors hover:bg-slate-50 dark:border-[#E5B52E]/35 dark:bg-[#10234F] dark:text-white"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Call Church Office', 'திருச்சபை அலுவலகத்தை அழைக்க')}</span>
                  </a>

                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('contact');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full px-4 py-2 font-tamil text-xs font-semibold text-[#1D4E89] underline-offset-2 hover:underline dark:text-[#E5B52E]"
                  >
                    {t('View Church Contact Details', 'திருச்சபை தொடர்பு விவரங்கள்')}
                  </a>
                </div>
                {offeringError && (
                  <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-rose-700">
                    {offeringError}
                  </p>
                )}
                {offeringSavedNotice && (
                  <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-tamil text-xs font-medium text-emerald-800">
                    {offeringSavedNotice}
                  </p>
                )}
              </div>
            )}
          </div>
        </Reveal>

        {/* Bottom Support Helpline */}
        <Reveal delay={0.16}>
          <p className="mt-8 flex flex-wrap items-center justify-center gap-1.5 text-center font-tamil text-sm text-slate-600 dark:text-slate-300">
            <HandHeart className="h-4 w-4 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
            <span>
              {t(
                'Need assistance with your offering? Call us at',
                'காணிக்கை தொடர்பான உதவிக்கு அழைக்கவும்:'
              )}
            </span>
            <a
              href={phoneHref}
              className="font-semibold text-[#1D4E89] underline-offset-2 hover:underline dark:text-[#E5B52E]"
            >
              <Phone className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {phoneDisplay}
            </a>
            <span>— {t('we would love to help.', 'உதவ மகிழ்ச்சியடைகிறோம்.')}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
