import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  createSubmissionRef,
  formatEnquiryWhatsApp,
  formatSubmissionTimestamp,
  openDirectWhatsApp,
} from '../lib/whatsappNotification';

const inputClass =
  'mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC]/70 px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] outline-none transition-colors focus:border-[#1D4E89] focus:bg-white focus:ring-2 focus:ring-[#1D4E89]/15 dark:border-[#E5B52E]/25 dark:bg-[#0B1E47] dark:text-white';

export function ContactEnquiryForm() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (name.trim().length < 2) {
      setError(t('Please enter your full name.', 'உங்கள் முழுப் பெயரை உள்ளிடவும்.'));
      return;
    }
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 7) {
      setError(t('Please enter a valid mobile number.', 'சரியான கைபேசி எண்ணை உள்ளிடவும்.'));
      return;
    }
    if (message.trim().length < 5) {
      setError(t('Please enter your enquiry message.', 'உங்கள் செய்தியை உள்ளிடவும்.'));
      return;
    }
    if (!consent) {
      setError(
        t(
          'Please confirm consent to share your enquiry with the ministry administrator via WhatsApp.',
          'வாட்ஸ்அப் வழியாக உங்கள் தகவலைப் பகிர சம்மதிக்கவும்.'
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const refId = createSubmissionRef('ENQ');
      const submittedAt = formatSubmissionTimestamp();
      const formatted = formatEnquiryWhatsApp({
        referenceId: refId,
        name,
        mobile,
        email,
        subject,
        category,
        message,
        submittedAt,
      });
      setSubmitted(true);
      setName('');
      setMobile('');
      setEmail('');
      setSubject('');
      setCategory('General Enquiry');
      setMessage('');
      setConsent(false);
      openDirectWhatsApp(formatted);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-10 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
      <div className="max-w-2xl">
        <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
          {t('Website Enquiry', 'இணையதள விசாரணை')}
        </p>
        <h3 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
          {t('Send Us a Message', 'எங்களுக்கு ஒரு செய்தி அனுப்புங்கள்')}
        </h3>
        <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
          {t(
            'Fill in your enquiry details below and click Submit to message Hebron Ministries directly on WhatsApp.',
            'உங்கள் விசாரணை விவரங்களைக் கீழே நிரப்பி சமர்ப்பிக்கவும்.'
          )}
        </p>
      </div>

      {submitted ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="font-tamil text-sm font-bold">
                {t(
                  'Your enquiry has been received successfully. Thank you for contacting Hebron Ministries.',
                  'உங்கள் விசாரணை வெற்றிகரமாகப் பெறப்பட்டது. நன்றி.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
            }}
            className="inline-flex min-h-[40px] items-center rounded-full border border-slate-300 bg-white px-5 py-2 font-tamil text-xs font-bold text-[#0B1E47] hover:bg-slate-50 dark:border-[#E5B52E]/30 dark:bg-[#0B1E47] dark:text-white"
          >
            {t('Send Another Enquiry', 'மற்றொரு விசாரணை அனுப்பு')}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enq-name" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Full Name *', 'முழுப் பெயர் *')}
            </label>
            <input id="enq-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-mobile" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Mobile Number *', 'கைபேசி எண் *')}
            </label>
            <input id="enq-mobile" type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-email" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Email Address (Optional)', 'மின்னஞ்சல் (விருப்பம்)')}
            </label>
            <input id="enq-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="enq-category" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Enquiry Category', 'விசாரணை வகை')}
            </label>
            <select id="enq-category" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              <option value="General Enquiry">{t('General Enquiry', 'பொது விசாரணை')}</option>
              <option value="Service Timings">{t('Service Timings', 'ஆராதனை நேரங்கள்')}</option>
              <option value="Ministries">{t('Ministries', 'ஊழியங்கள்')}</option>
              <option value="Branch Churches">{t('Branch Churches', 'கிளை சபைகள்')}</option>
              <option value="Publications / Magazine">{t('Publications / Magazine', 'நூல்கள் / இதழ்')}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="enq-subject" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Subject', 'பொருள்')}
            </label>
            <input id="enq-subject" type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="enq-message" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('Message *', 'செய்தி *')}
            </label>
            <textarea id="enq-message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 sm:col-span-2 dark:border-[#E5B52E]/20 dark:bg-[#0B1E47]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1D4E89]"
            />
            <span className="font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'I agree to share my enquiry details with Hebron Ministries.',
                'எனது விசாரணை விவரங்களை எபிரோன் ஊழியங்களுடன் பகிர சம்மதிக்கிறேன்.'
              )}
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 sm:col-span-2">
              {error}
            </p>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-7 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#10234F] disabled:opacity-60 dark:bg-[#E5B52E] dark:text-[#10234F]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? t('Sending...', 'அனுப்புகிறது...') : t('Submit Enquiry', 'விசாரணையை அனுப்பு')}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
