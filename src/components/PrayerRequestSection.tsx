import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { SANCTUARY_VISUALS } from '../data/churchData';
import { refreshScrollTriggers } from '../lib/gsapConfig';
import { submitPrayerRequest } from '../services/formsService';
import {
  createSubmissionRef,
  formatPrayerRequestWhatsApp,
  formatSubmissionTimestamp,
  openDirectWhatsApp,
} from '../lib/whatsappNotification';
import { Reveal } from './Reveal';

type PrayerLanguage = 'en' | 'ta';

interface FormErrors {
  name?: string;
  contactNumber?: string;
  prayerRequest?: string;
}

const COPY_BY_LANG: Record<
  PrayerLanguage,
  {
    eyebrow: string;
    heading: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    requestLabel: string;
    requestPlaceholder: string;
    consentLabel: string;
    submitBtn: string;
    submittingBtn: string;
    submitFailed: string;
    privacyNote: string;
    successTitle: string;
    successBody: string;
    resetBtn: string;
    errors: {
      name: string;
      contactRequired: string;
      contactInvalid: string;
      prayerRequest: string;
    };
  }
> = {
  en: {
    eyebrow: 'The Altar of Prayer',
    heading: 'Prayer Request',
    subtitle:
      'Share your prayer need with confidence. All prayer requests and contact details remain strictly private and protected.',
    nameLabel: 'Name',
    namePlaceholder: 'Enter your name',
    phoneLabel: 'Contact Number',
    phonePlaceholder: 'Enter your contact number',
    requestLabel: 'Prayer Request',
    requestPlaceholder: 'Write your prayer request here...',
    consentLabel: 'Would you like Hebron Prayer Warriors to contact you for prayer?',
    submitBtn: 'Submit',
    submittingBtn: 'Submitting...',
    submitFailed:
      'Could not submit your prayer request right now. Please check your connection and try again.',
    privacyNote:
      'All submitted prayer request information is strictly confidential and protected.',
    successTitle: 'Prayer Request Submitted',
    successBody:
      'Thank you for sharing your prayer request with Hebron Castle Church. Your prayer need has been received confidentially, and all personal details remain protected.',
    resetBtn: 'Submit Another Prayer Request',
    errors: {
      name: 'Please enter your name.',
      contactRequired: 'Please enter your contact number.',
      contactInvalid: 'Please enter a valid contact number.',
      prayerRequest: 'Please enter your prayer request.',
    },
  },
  ta: {
    eyebrow: 'ஜெப பலிபீடம்',
    heading: 'ஜெப விண்ணப்பம்',
    subtitle:
      'உங்கள் ஜெபத் தேவைகளை நம்பிக்கையுடன் பகிருங்கள். அனைத்து ஜெப விண்ணப்பங்களும் தனிப்பட்ட தகவல்களும் ரகசியமாகப் பாதுகாக்கப்படும்.',
    nameLabel: 'பெயர்',
    namePlaceholder: 'உங்கள் பெயரை உள்ளிடவும்',
    phoneLabel: 'தொடர்பு எண்',
    phonePlaceholder: 'உங்கள் தொடர்பு எண்ணை உள்ளிடவும்',
    requestLabel: 'ஜெப விண்ணப்பம்',
    requestPlaceholder: 'உங்கள் ஜெப விண்ணப்பத்தை இங்கே எழுதவும்...',
    consentLabel: 'ஜெபத்திற்காக ஹெப்ரோன் ஜெப வீரர்கள் உங்களைத் தொடர்பு கொள்ள வேண்டுமா?',
    submitBtn: 'சமர்ப்பிக்கவும்',
    submittingBtn: 'சமர்ப்பிக்கப்படுகிறது...',
    submitFailed:
      'தற்போது உங்கள் ஜெப விண்ணப்பத்தைச் சமர்ப்பிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
    privacyNote:
      'சமர்ப்பிக்கப்படும் அனைத்து ஜெப விண்ணப்பத் தகவல்களும் முழுமையாக ரகசியமாகப் பாதுகாக்கப்படும்.',
    successTitle: 'ஜெப விண்ணப்பம் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது',
    successBody:
      'உங்கள் ஜெப விண்ணப்பத்தை எபிரோன் கோட்டை திருச்சபையுடன் பகிர்ந்தமைக்கு நன்றி. உங்கள் விண்ணப்பம் பாதுகாப்பாகப் பெறப்பட்டது; உங்கள் தனிப்பட்ட விவரங்கள் முழுமையாகப் பாதுகாக்கப்படுகின்றன.',
    resetBtn: 'மற்றொரு ஜெப விண்ணப்பத்தைச் சமர்ப்பிக்கவும்',
    errors: {
      name: 'தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.',
      contactRequired: 'தயவுசெய்து உங்கள் தொடர்பு எண்ணை உள்ளிடவும்.',
      contactInvalid: 'சரியான தொடர்பு எண்ணை உள்ளிடவும்.',
      prayerRequest: 'தயவுசெய்து உங்கள் ஜெப விண்ணப்பத்தை உள்ளிடவும்.',
    },
  },
};

interface PrayerRequestSectionProps {
  inMinistries?: boolean;
}

export function PrayerRequestSection({ inMinistries = false }: PrayerRequestSectionProps) {
  const { lang: siteLang } = useLanguage();
  const [language, setLanguage] = useState<PrayerLanguage>(
    siteLang === 'ta' ? 'ta' : 'en'
  );
  const [name, setName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [prayerRequest, setPrayerRequest] = useState('');
  const [wantContact, setWantContact] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [altarImgFailed, setAltarImgFailed] = useState(false);

  useEffect(() => {
    setLanguage(siteLang === 'ta' ? 'ta' : 'en');
  }, [siteLang]);

  const copy = COPY_BY_LANG[language];

  useEffect(() => {
    refreshScrollTriggers();
  }, [submitted, language]);

  const handleLanguageChange = (nextLang: PrayerLanguage) => {
    setLanguage(nextLang);
    setErrors({});
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = copy.errors.name;
    }

    const digitsOnly = contactNumber.replace(/\D/g, '');
    if (!contactNumber.trim()) {
      nextErrors.contactNumber = copy.errors.contactRequired;
    } else if (digitsOnly.length < 7) {
      nextErrors.contactNumber = copy.errors.contactInvalid;
    }

    if (!prayerRequest.trim() || prayerRequest.trim().length < 3) {
      nextErrors.prayerRequest = copy.errors.prayerRequest;
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitPrayerRequest({
        name,
        contactNumber,
        prayerRequest,
        wantContact,
        language,
      });

      const refId = createSubmissionRef('PRY');
      const submittedAt = formatSubmissionTimestamp();
      const waMessage = formatPrayerRequestWhatsApp({
        referenceId: refId,
        name,
        mobile: contactNumber,
        requestText: prayerRequest,
        consentToContact: wantContact,
        submittedAt,
      });

      // Clear submitted personal fields only after confirmed Supabase insert, then redirect directly to WhatsApp.
      setName('');
      setContactNumber('');
      setPrayerRequest('');
      setWantContact(false);
      setSubmitted(true);
      openDirectWhatsApp(waMessage);
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message.trim()
          ? err.message
          : copy.submitFailed
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setContactNumber('');
    setPrayerRequest('');
    setWantContact(false);
    setErrors({});
    setSubmitError('');
    setSubmitted(false);
  };

  return (
    <section
      id="prayer-request"
      className={`py-10 transition-colors duration-200 sm:py-14 ${
        inMinistries
          ? 'border-t border-[#1D4E89]/15 bg-[#F5F7FA] dark:border-[#E5B52E]/20 dark:bg-[#10234F]'
          : 'bg-[#FFFFFF] dark:bg-[#10234F]'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-[#1D4E89]/15 bg-white shadow-[0_20px_50px_-20px_rgba(16,35,79,0.14)] dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            {/* Sanctuary Prayer Altar Visual Strip */}
            <div className="relative h-48 overflow-hidden bg-[#10234F] sm:h-56">
              {!altarImgFailed ? (
                <img
                  src={SANCTUARY_VISUALS.prayerAltar.src}
                  alt={SANCTUARY_VISUALS.prayerAltar.alt}
                  loading="eager"
                  referrerPolicy="no-referrer"
                  onError={() => setAltarImgFailed(true)}
                  className="h-full w-full object-cover object-center opacity-85"
                />
              ) : (
                <div className="h-full w-full bg-[#0B1E47]" />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#06112B]/90 via-[#0B1E47]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-6 text-white sm:flex-row sm:items-end sm:px-10">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#F4B41A] uppercase">
                    {inMinistries
                      ? language === 'ta'
                        ? 'ஊழியங்கள் · ஜெப உதவி மையம்'
                        : 'Ministries · Prayer Helpline'
                      : copy.eyebrow}
                  </p>
                  {inMinistries ? (
                    <h2 className="mt-1 font-tamil font-display text-2xl font-bold text-white sm:text-3xl">
                      {language === 'ta'
                        ? 'ஜெப உதவி மையம் & விண்ணப்பம்'
                        : 'Prayer Helpline & Request'}
                    </h2>
                  ) : (
                    <h1 className="mt-1 font-tamil font-display text-2xl font-bold text-white sm:text-3xl">
                      {copy.heading}
                    </h1>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Select prayer request form language"
                  className="inline-flex shrink-0 self-start rounded-full border border-[#F4B41A]/40 bg-[#0B1E47]/80 p-1 backdrop-blur-md sm:self-auto"
                >
                  <button
                    type="button"
                    aria-pressed={language === 'en'}
                    onClick={() => handleLanguageChange('en')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      language === 'en'
                        ? 'bg-[#F4B41A] font-bold text-[#0B1E47]'
                        : 'text-slate-200 hover:text-[#F4B41A]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    aria-pressed={language === 'ta'}
                    onClick={() => handleLanguageChange('ta')}
                    className={`font-tamil rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      language === 'ta'
                        ? 'bg-[#F4B41A] font-bold text-[#0B1E47]'
                        : 'text-slate-200 hover:text-[#F4B41A]'
                    }`}
                  >
                    தமிழ்
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-10 lg:p-12">
              <p className="font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {copy.subtitle}
              </p>

              {submitted ? (
                <motion.div
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, scale: 0.98, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 text-center dark:border-[#F4B41A]/30 dark:bg-[#081636]"
                >
                  <CheckCircle2
                    className="mx-auto h-11 w-11 text-[#1B5CE6] dark:text-[#F4B41A]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {copy.successTitle}
                  </h3>
                  <p className="mx-auto mt-3 max-w-lg font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {copy.successBody}
                  </p>

                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98]"
                    >
                      {copy.resetBtn}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="prayer-name"
                        className="block font-tamil text-xs font-semibold tracking-wide text-[#0B1E47] dark:text-slate-200"
                      >
                        {copy.nameLabel} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="prayer-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder={copy.namePlaceholder}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'prayer-name-error' : undefined}
                        className={`mt-2 w-full rounded-xl border bg-[#F8FAFC]/60 px-4 py-3 font-tamil text-sm text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-[#0B1E47] dark:text-white dark:focus:bg-[#081636] ${
                          errors.name
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="prayer-name-error"
                          role="alert"
                          className="mt-1.5 font-tamil text-xs font-medium text-rose-600 dark:text-rose-400"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="prayer-phone"
                        className="block font-tamil text-xs font-semibold tracking-wide text-[#0B1E47] dark:text-slate-200"
                      >
                        {copy.phoneLabel} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="prayer-phone"
                        type="tel"
                        required
                        value={contactNumber}
                        onChange={(e) => {
                          setContactNumber(e.target.value);
                          if (errors.contactNumber) {
                            setErrors((prev) => ({ ...prev, contactNumber: undefined }));
                          }
                        }}
                        placeholder={copy.phonePlaceholder}
                        aria-invalid={Boolean(errors.contactNumber)}
                        aria-describedby={
                          errors.contactNumber ? 'prayer-phone-error' : undefined
                        }
                        className={`mt-2 w-full rounded-xl border bg-[#F8FAFC]/60 px-4 py-3 font-tamil text-sm tabular-nums text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-[#0B1E47] dark:text-white dark:focus:bg-[#081636] ${
                          errors.contactNumber
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.contactNumber && (
                        <p
                          id="prayer-phone-error"
                          role="alert"
                          className="mt-1.5 font-tamil text-xs font-medium text-rose-600 dark:text-rose-400"
                        >
                          {errors.contactNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="prayer-message"
                        className="block font-tamil text-xs font-semibold tracking-wide text-[#0B1E47] dark:text-slate-200"
                      >
                        {copy.requestLabel} <span className="text-rose-600">*</span>
                      </label>
                      <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {prayerRequest.length} chars
                      </span>
                    </div>
                    <textarea
                      id="prayer-message"
                      rows={5}
                      required
                      value={prayerRequest}
                      onChange={(e) => {
                        setPrayerRequest(e.target.value);
                        if (errors.prayerRequest) {
                          setErrors((prev) => ({ ...prev, prayerRequest: undefined }));
                        }
                      }}
                      placeholder={copy.requestPlaceholder}
                      aria-invalid={Boolean(errors.prayerRequest)}
                      aria-describedby={
                        errors.prayerRequest ? 'prayer-message-error' : undefined
                      }
                      className={`mt-2 w-full rounded-xl border bg-[#F8FAFC]/60 px-4 py-3 font-tamil text-sm text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-[#0B1E47] dark:text-white dark:focus:bg-[#081636] ${
                        errors.prayerRequest
                          ? 'border-rose-500'
                          : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                      }`}
                    />
                    {errors.prayerRequest && (
                      <p
                        id="prayer-message-error"
                        role="alert"
                        className="mt-1.5 font-tamil text-xs font-medium text-rose-600 dark:text-rose-400"
                      >
                        {errors.prayerRequest}
                      </p>
                    )}
                  </div>

                  {/* Optional Contact Consent Checkbox */}
                  <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/75 p-4 transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                    <label
                      htmlFor="prayer-warrior-consent"
                      className="flex cursor-pointer items-start gap-3"
                    >
                      <input
                        id="prayer-warrior-consent"
                        type="checkbox"
                        checked={wantContact}
                        onChange={(e) => setWantContact(e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#D99B0E] dark:accent-[#F4B41A]"
                      />
                      <span className="font-tamil text-sm leading-relaxed text-[#0B1E47] dark:text-slate-200">
                        {copy.consentLabel}
                      </span>
                    </label>
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-tamil text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center dark:border-[#F4B41A]/20">
                    <p className="flex items-center gap-2 font-tamil text-xs text-slate-500 dark:text-slate-400">
                      <Lock
                        className="h-4 w-4 shrink-0 text-[#1B5CE6] dark:text-[#F4B41A]"
                        aria-hidden="true"
                      />
                      <span>{copy.privacyNote}</span>
                    </p>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-7 py-3 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? copy.submittingBtn : copy.submitBtn}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
