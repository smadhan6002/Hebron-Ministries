import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Lock,
  MapPin,
  PlusCircle,
  Send,
  UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { refreshScrollTriggers } from '../lib/gsapConfig';
import { submitMembershipApplication } from '../services/formsService';
import {
  createSubmissionRef,
  formatMembershipWhatsApp,
  formatSubmissionTimestamp,
  openDirectWhatsApp,
} from '../lib/whatsappNotification';
import { GoldRule, Reveal, RevealMedia, StaggerGrid } from './Reveal';

type YesNoValue = '' | 'Yes' | 'No';

interface MembershipFormState {
  date: string;
  name: string;
  familyMembers: string;
  age: string;
  address: string;
  gender: string;
  mobileNumber: string;
  whatsappNumber: string;
  maritalStatus: string;
  acceptedChrist: YesNoValue;
  homeVisit: YesNoValue;
  seasonalGreetings: YesNoValue;
  baptism: YesNoValue;
}

type MembershipFormErrors = Partial<Record<keyof MembershipFormState, string>>;

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createInitialFormState(): MembershipFormState {
  return {
    date: getTodayIsoDate(),
    name: '',
    familyMembers: '',
    age: '',
    address: '',
    gender: '',
    mobileNumber: '',
    whatsappNumber: '',
    maritalStatus: '',
    acceptedChrist: '',
    homeVisit: '',
    seasonalGreetings: '',
    baptism: '',
  };
}

interface MembershipAndBranchesSectionProps {
  homePreview?: boolean;
}

export function MembershipAndBranchesSection({
  homePreview = false,
}: MembershipAndBranchesSectionProps) {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { branches, regionalBranches } = useChurchContent();
  const [failedBranchImg, setFailedBranchImg] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<MembershipFormState>(createInitialFormState);
  const [errors, setErrors] = useState<MembershipFormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    refreshScrollTriggers();
  }, [submitted]);

  const updateField = <K extends keyof MembershipFormState>(
    field: K,
    value: MembershipFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = (): MembershipFormErrors => {
    const next: MembershipFormErrors = {};

    if (!form.date.trim()) {
      next.date = t('Please select a date.', 'தயவுசெய்து தேதியைத் தேர்ந்தெடுக்கவும்.');
    }

    if (!form.name.trim()) {
      next.name = t('Please enter your full name.', 'தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.');
    }

    const familyCount = Number(form.familyMembers);
    if (!form.familyMembers.trim() || Number.isNaN(familyCount) || familyCount < 1) {
      next.familyMembers = t(
        'Please enter a valid number of family members (minimum 1).',
        'குடும்ப உறுப்பினர்களின் சரியான எண்ணிக்கையை உள்ளிடவும் (குறைந்தது 1).'
      );
    }

    const ageValue = Number(form.age);
    if (!form.age.trim() || Number.isNaN(ageValue) || ageValue < 1 || ageValue > 120) {
      next.age = t('Please enter a valid age (1–120).', 'சரியான வயதை உள்ளிடவும் (1–120).');
    }

    if (!form.address.trim() || form.address.trim().length < 5) {
      next.address = t(
        'Please enter your complete residential address.',
        'தயவுசெய்து உங்கள் முழு முகவரியை உள்ளிடவும்.'
      );
    }

    if (!form.gender) {
      next.gender = t('Please select your gender.', 'தயவுசெய்து பாலினத்தைத் தேர்ந்தெடுக்கவும்.');
    }

    const mobileDigits = form.mobileNumber.replace(/\D/g, '');
    if (mobileDigits.length < 7) {
      next.mobileNumber = t(
        'Please enter a valid mobile number.',
        'சரியான கைபேசி எண்ணை உள்ளிடவும்.'
      );
    }

    const whatsappDigits = form.whatsappNumber.replace(/\D/g, '');
    if (whatsappDigits.length < 7) {
      next.whatsappNumber = t(
        'Please enter a valid WhatsApp number.',
        'சரியான வாட்ஸ்அப் எண்ணை உள்ளிடவும்.'
      );
    }

    if (!form.maritalStatus) {
      next.maritalStatus = t(
        'Please select your marital status.',
        'தயவுசெய்து திருமண நிலையைத் தேர்ந்தெடுக்கவும்.'
      );
    }

    if (!form.acceptedChrist) {
      next.acceptedChrist = t('Please select Yes or No.', 'ஆம் அல்லது இல்லை என்பதைத் தேர்ந்தெடுக்கவும்.');
    }

    if (!form.homeVisit) {
      next.homeVisit = t('Please select Yes or No.', 'ஆம் அல்லது இல்லை என்பதைத் தேர்ந்தெடுக்கவும்.');
    }

    if (!form.seasonalGreetings) {
      next.seasonalGreetings = t('Please select Yes or No.', 'ஆம் அல்லது இல்லை என்பதைத் தேர்ந்தெடுக்கவும்.');
    }

    if (!form.baptism) {
      next.baptism = t('Please select Yes or No.', 'ஆம் அல்லது இல்லை என்பதைத் தேர்ந்தெடுக்கவும்.');
    }

    return next;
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
      await submitMembershipApplication({
        name: form.name,
        familyMembers: Number(form.familyMembers),
        age: Number(form.age),
        address: form.address,
        gender: form.gender,
        mobileNumber: form.mobileNumber,
        whatsappNumber: form.whatsappNumber,
        maritalStatus: form.maritalStatus,
        acceptedChrist: form.acceptedChrist,
        homeVisit: form.homeVisit,
        seasonalGreetings: form.seasonalGreetings,
        baptism: form.baptism,
      });

      const refId = createSubmissionRef('MEM');
      const submittedAt = formatSubmissionTimestamp();
      const waMessage = formatMembershipWhatsApp({
        referenceId: refId,
        fullName: form.name,
        date: form.date,
        age: form.age,
        gender: form.gender,
        familyMembers: form.familyMembers,
        mobile: form.mobileNumber,
        whatsapp: form.whatsappNumber,
        address: form.address,
        maritalStatus: form.maritalStatus,
        acceptedChrist: form.acceptedChrist,
        homeVisit: form.homeVisit,
        seasonalGreetings: form.seasonalGreetings,
        baptism: form.baptism,
        submittedAt,
      });

      // Clear personal details only after confirmed Supabase insert, then redirect directly to WhatsApp.
      setForm(createInitialFormState());
      setSubmitted(true);
      openDirectWhatsApp(waMessage);
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message.trim()
          ? err.message
          : t(
              'Could not submit your membership registration right now. Please try again.',
              'உங்கள் அங்கத்துவப் பதிவைச் சமர்ப்பிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.'
            )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(createInitialFormState());
    setErrors({});
    setSubmitError('');
    setSubmitted(false);
  };

  const inputBaseClass =
    'mt-1.5 w-full min-h-[44px] rounded-xl border bg-[#F8FAFC]/60 px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-[#0B1E47] dark:text-white dark:focus:bg-[#081636]';

  const yesNoQuestions: Array<{
    key: 'acceptedChrist' | 'homeVisit' | 'seasonalGreetings' | 'baptism';
    number: number;
    labelEn: string;
    labelTa: string;
  }> = [
    {
      key: 'acceptedChrist',
      number: 10,
      labelEn: 'Have you accepted Jesus Christ?',
      labelTa: 'நீங்கள் இயேசு கிறிஸ்துவை ஏற்றுக்கொண்டீர்களா?',
    },
    {
      key: 'homeVisit',
      number: 11,
      labelEn: 'Would you like us to visit your home?',
      labelTa: 'நாங்கள் உங்கள் இல்லத்திற்கு வர விரும்புகிறீர்களா?',
    },
    {
      key: 'seasonalGreetings',
      number: 12,
      labelEn: 'May we send seasonal greetings through post?',
      labelTa: 'தபால் மூலம் பண்டிகை வாழ்த்துக்களை அனுப்பலாமா?',
    },
    {
      key: 'baptism',
      number: 13,
      labelEn: 'Did you take baptism?',
      labelTa: 'நீங்கள் ஞானஸ்நானம் பெற்றீர்களா?',
    },
  ];

  return (
    <section
      id={homePreview ? 'branches' : 'membership'}
      className={`py-10 transition-colors duration-200 sm:py-14 ${
        homePreview
          ? 'border-t border-[#1D4E89]/15 bg-[#F5F7FA] dark:border-[#E5B52E]/20 dark:bg-[#10234F]'
          : 'bg-[#FFFFFF] dark:bg-[#10234F]'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Membership Registration Form (Section 15) — shown on Membership page */}
        {!homePreview && (
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-[#1D4E89]/15 bg-white shadow-[0_20px_50px_-20px_rgba(16,35,79,0.14)] dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="border-b border-[#1D4E89]/10 bg-[#F5F7FA] px-6 py-7 sm:px-10 dark:border-[#E5B52E]/20 dark:bg-[#0C1B3D]">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Church Membership Details', 'திருச்சபை அங்கத்துவ விவரங்கள்')}
                  </p>
                  <h1 className="mt-1.5 font-tamil font-display text-2xl font-bold tracking-tight text-[#10234F] sm:text-3xl dark:text-white">
                    {t('Membership Registration Form', 'திருச்சபை அங்கத்துவப் பதிவு படிவம்')}
                  </h1>
                  <GoldRule className="mt-3.5" />
                  <p className="mt-3 max-w-2xl font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'Register your family with Hebron Castle Church. All personal details submitted below are strictly confidential and protected.',
                      'எபிரோன் கோட்டை திருச்சபையில் உங்கள் குடும்பத்தைப் பதிவு செய்யுங்கள். சமர்ப்பிக்கப்படும் அனைத்து தனிப்பட்ட விவரங்களும் பாதுகாப்பாகவும் ரகசியமாகவும் வைக்கப்படும்.'
                    )}
                  </p>
                </div>
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#1D4E89]/15 bg-white text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-[#E5B52E]">
                  <UserPlus className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-10">
              {submitted ? (
                <motion.div
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, scale: 0.98, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 text-center dark:border-[#F4B41A]/30 dark:bg-[#081636]"
                >
                  <CheckCircle2
                    className="mx-auto h-12 w-12 text-[#1B5CE6] dark:text-[#F4B41A]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                    {t(
                      'Membership Registration Submitted Successfully',
                      'அங்கத்துவப் பதிவு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது'
                    )}
                  </h3>
                  <p className="mx-auto mt-3 max-w-lg font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {t(
                      'Thank you for registering with Hebron Castle Church. Your personal details are protected and will not be shared or displayed publicly.',
                      'எபிரோன் கோட்டை திருச்சபையில் பதிவு செய்தமைக்கு நன்றி. உங்கள் தனிப்பட்ட தகவல்கள் பாதுகாக்கப்படுகின்றன; பொதுவில் பகிரப்படாது.'
                    )}
                  </p>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98]"
                    >
                      {t('Register Another Member', 'மற்றொரு பதிவைச் சமர்ப்பிக்க')}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* 1. Date */}
                    <div>
                      <label
                        htmlFor="member-date"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('1. Date', '1. தேதி')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-date"
                        type="date"
                        required
                        value={form.date}
                        onChange={(e) => updateField('date', e.target.value)}
                        aria-invalid={Boolean(errors.date)}
                        aria-describedby={errors.date ? 'member-date-error' : undefined}
                        className={`${inputBaseClass} ${
                          errors.date
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.date && (
                        <p id="member-date-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.date}
                        </p>
                      )}
                    </div>

                    {/* 2. Name */}
                    <div className="lg:col-span-2">
                      <label
                        htmlFor="member-name"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('2. Name', '2. பெயர்')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder={t('Enter full name', 'உங்கள் முழு பெயரை உள்ளிடவும்')}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'member-name-error' : undefined}
                        className={`${inputBaseClass} ${
                          errors.name
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.name && (
                        <p id="member-name-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* 3. Number of Family Members */}
                    <div>
                      <label
                        htmlFor="member-family-count"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('3. Number of Family Members', '3. குடும்ப உறுப்பினர்களின் எண்ணிக்கை')}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-family-count"
                        type="number"
                        min={1}
                        max={50}
                        required
                        value={form.familyMembers}
                        onChange={(e) => updateField('familyMembers', e.target.value)}
                        placeholder={t('e.g. 4', 'உதாரணம்: 4')}
                        aria-invalid={Boolean(errors.familyMembers)}
                        aria-describedby={
                          errors.familyMembers ? 'member-family-error' : undefined
                        }
                        className={`${inputBaseClass} tabular-nums ${
                          errors.familyMembers
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.familyMembers && (
                        <p id="member-family-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.familyMembers}
                        </p>
                      )}
                    </div>

                    {/* 4. Age */}
                    <div>
                      <label
                        htmlFor="member-age"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('4. Age', '4. வயது')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-age"
                        type="number"
                        min={1}
                        max={120}
                        required
                        value={form.age}
                        onChange={(e) => updateField('age', e.target.value)}
                        placeholder={t('Enter age', 'வயது')}
                        aria-invalid={Boolean(errors.age)}
                        aria-describedby={errors.age ? 'member-age-error' : undefined}
                        className={`${inputBaseClass} tabular-nums ${
                          errors.age
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.age && (
                        <p id="member-age-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.age}
                        </p>
                      )}
                    </div>

                    {/* 6. Gender */}
                    <div>
                      <label
                        htmlFor="member-gender"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('6. Gender', '6. பாலினம்')} <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="member-gender"
                        required
                        value={form.gender}
                        onChange={(e) => updateField('gender', e.target.value)}
                        aria-invalid={Boolean(errors.gender)}
                        aria-describedby={errors.gender ? 'member-gender-error' : undefined}
                        className={`${inputBaseClass} ${
                          errors.gender
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      >
                        <option value="">{t('Select Gender', 'பாலினத்தைத் தேர்ந்தெடுக்கவும்')}</option>
                        <option value="Male">{t('Male', 'ஆண்')}</option>
                        <option value="Female">{t('Female', 'பெண்')}</option>
                        <option value="Other">{t('Other', 'மற்றவை')}</option>
                      </select>
                      {errors.gender && (
                        <p id="member-gender-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.gender}
                        </p>
                      )}
                    </div>

                    {/* 5. Address */}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label
                        htmlFor="member-address"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('5. Address', '5. முகவரி')} <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        id="member-address"
                        rows={3}
                        required
                        value={form.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        placeholder={t(
                          'Door No., Street, Area, City, Pincode',
                          'வீட்டு எண், தெரு, பகுதி, நகரம், அஞ்சல் குறியீடு'
                        )}
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? 'member-address-error' : undefined}
                        className={`mt-1.5 w-full rounded-xl border bg-[#F8FAFC]/60 px-3.5 py-2.5 font-tamil text-sm text-[#0B1E47] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-[#0B1E47] dark:text-white dark:focus:bg-[#081636] ${
                          errors.address
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.address && (
                        <p id="member-address-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.address}
                        </p>
                      )}
                    </div>

                    {/* 7. Mobile Number */}
                    <div>
                      <label
                        htmlFor="member-mobile"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('7. Mobile Number', '7. கைபேசி எண்')} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-mobile"
                        type="tel"
                        required
                        value={form.mobileNumber}
                        onChange={(e) => updateField('mobileNumber', e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        aria-invalid={Boolean(errors.mobileNumber)}
                        aria-describedby={
                          errors.mobileNumber ? 'member-mobile-error' : undefined
                        }
                        className={`${inputBaseClass} tabular-nums ${
                          errors.mobileNumber
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.mobileNumber && (
                        <p id="member-mobile-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>

                    {/* 8. WhatsApp Number */}
                    <div>
                      <label
                        htmlFor="member-whatsapp"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('8. WhatsApp Number', '8. வாட்ஸ்அப் எண்')}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="member-whatsapp"
                        type="tel"
                        required
                        value={form.whatsappNumber}
                        onChange={(e) => updateField('whatsappNumber', e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        aria-invalid={Boolean(errors.whatsappNumber)}
                        aria-describedby={
                          errors.whatsappNumber ? 'member-whatsapp-error' : undefined
                        }
                        className={`${inputBaseClass} tabular-nums ${
                          errors.whatsappNumber
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      />
                      {errors.whatsappNumber && (
                        <p id="member-whatsapp-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.whatsappNumber}
                        </p>
                      )}
                    </div>

                    {/* 9. Marital Status */}
                    <div>
                      <label
                        htmlFor="member-marital-status"
                        className="block font-tamil text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300"
                      >
                        {t('9. Marital Status', '9. திருமண நிலை')}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="member-marital-status"
                        required
                        value={form.maritalStatus}
                        onChange={(e) => updateField('maritalStatus', e.target.value)}
                        aria-invalid={Boolean(errors.maritalStatus)}
                        aria-describedby={
                          errors.maritalStatus ? 'member-marital-error' : undefined
                        }
                        className={`${inputBaseClass} ${
                          errors.maritalStatus
                            ? 'border-rose-500'
                            : 'border-slate-200 focus:border-[#D99B0E] dark:border-[#F4B41A]/30 dark:focus:border-[#F4B41A]'
                        }`}
                      >
                        <option value="">
                          {t('Select Marital Status', 'திருமண நிலையைத் தேர்ந்தெடுக்கவும்')}
                        </option>
                        <option value="Married">{t('Married', 'திருமணமானவர்')}</option>
                        <option value="Single">{t('Single', 'திருமணமாகாதவர்')}</option>
                        <option value="Widow">{t('Widow', 'விதவை')}</option>
                        <option value="Widower">{t('Widower', 'மனைவியை இழந்தவர்')}</option>
                      </select>
                      {errors.maritalStatus && (
                        <p id="member-marital-error" role="alert" className="mt-1 font-tamil text-xs text-rose-600 dark:text-rose-400">
                          {errors.maritalStatus}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 10–13. Yes / No Spiritual & Pastoral Questions */}
                  <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
                    {yesNoQuestions.map((q) => {
                      const fieldError = errors[q.key];
                      const currentVal = form[q.key];
                      return (
                        <div
                          key={q.key}
                          role="group"
                          aria-labelledby={`member-${q.key}-label`}
                          className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                            fieldError
                              ? 'border-rose-500 bg-rose-50/30 dark:bg-rose-950/10'
                              : 'border-slate-200/90 bg-[#F8FAFC]/70 dark:border-[#F4B41A]/20 dark:bg-[#081636]'
                          }`}
                        >
                          <p
                            id={`member-${q.key}-label`}
                            className="font-tamil text-xs font-semibold text-[#0B1E47] dark:text-slate-200"
                          >
                            {q.number}. {lang === 'ta' ? q.labelTa : q.labelEn}{' '}
                            <span className="text-rose-600">*</span>
                          </p>
                          <div className="mt-3 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                            {(['Yes', 'No'] as const).map((option) => {
                              const checked = currentVal === option;
                              return (
                                <label
                                  key={option}
                                  className={`inline-flex min-h-[42px] sm:min-w-[100px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2 font-tamil text-sm transition-colors ${
                                    checked
                                      ? 'border-[#F4B41A] bg-[#F4B41A] font-bold text-[#0B1E47] shadow-sm'
                                      : 'border-slate-200 bg-white font-medium text-[#0B1E47] hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`member-${q.key}`}
                                    value={option}
                                    checked={checked}
                                    onChange={() => updateField(q.key, option)}
                                    className="sr-only"
                                  />
                                  <span>
                                    {option === 'Yes' ? t('Yes', 'ஆம்') : t('No', 'இல்லை')}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          {fieldError && (
                            <p role="alert" className="mt-2 font-tamil text-xs text-rose-600 dark:text-rose-400">
                              {fieldError}
                            </p>
                          )}
                        </div>
                      );
                    })}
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
                      <span>
                        {t(
                          'Your personal details are protected, kept strictly confidential, and never shared publicly.',
                          'உங்கள் தனிப்பட்ட தகவல்கள் பாதுகாக்கப்பட்டு ரகசியமாக வைக்கப்படும்; பொதுவில் பகிரப்படாது.'
                        )}
                      </span>
                    </p>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-7 py-3 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm shadow-amber-900/15 transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {submitting
                          ? t('Submitting Registration...', 'சமர்ப்பிக்கப்படுகிறது...')
                          : t('Submit Membership Details', 'அங்கத்துவ விவரங்களைச் சமர்ப்பிக்கவும்')}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
          </Reveal>
        )}

        {homePreview && (
        <StaggerGrid>
          {/* Branch Churches Directory */}
          <div
            id={homePreview ? undefined : 'branches'}
            className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-[#F4B41A] hover:shadow-lg sm:p-8 dark:border-[#F4B41A]/20 dark:bg-[#10285A] dark:hover:border-[#F4B41A]"
          >
            <div>
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                {t('Fellowship Network', 'திருச்சபை கிளை அமைப்பு')}
              </p>
              <h2 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                {t('Branch Churches', 'கிளைத் திருச்சபைகள்')}
              </h2>
              <GoldRule className="mt-4" />
              <p className="mt-4 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(
                  'Hebron Ministries have multiple branch churches located in both Tamil Nadu and Andhra Pradesh.',
                  'தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் ஆகிய இரு மாநிலங்களிலும் எபிரோன் ஊழியங்களின் பல கிளைத் திருச்சபைகள் உள்ளன.'
                )}
              </p>

              {branches.filter((b) => !b.isCustom).length > 0 ? (
                <div className="mt-6 space-y-4">
                  {branches
                    .filter((b) => !b.isCustom)
                    .map((branch) => (
                    <article
                      key={branch.id}
                      className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/70 sm:grid-cols-12 dark:border-[#F4B41A]/20 dark:bg-[#081636]"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#0B1E47] sm:col-span-5 sm:aspect-auto sm:h-full">
                        {branch.image && !failedBranchImg[branch.id] ? (
                          <RevealMedia className="h-full w-full">
                            <img
                              src={branch.image}
                              alt={branch.imageAlt || branch.name}
                              loading="eager"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedBranchImg((prev) => ({
                                  ...prev,
                                  [branch.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                            />
                          </RevealMedia>
                        ) : (
                          <div className="flex h-full min-h-[160px] items-center justify-center bg-slate-50 text-[#1B5CE6] dark:bg-[#081636] dark:text-[#F4B41A]">
                            <MapPin className="h-8 w-8" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col justify-center p-5 sm:col-span-7 sm:p-6">
                        <p className="font-tamil text-[11px] font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                          {branch.isCustom
                            ? lang === 'ta'
                              ? branch.cityTa
                              : branch.city
                            : t('Hebron Ministries', 'எபிரோன் ஊழியங்கள்')}
                        </p>
                        <h3 className="mt-1 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                          {branch.isCustom
                            ? lang === 'ta'
                              ? branch.nameTa
                              : branch.name
                            : t('Our Branch Churches', 'எங்கள் கிளை திருச்சபைகள்')}
                        </h3>
                        <p className="mt-3 font-tamil text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                          {branch.isCustom
                            ? lang === 'ta'
                              ? branch.addressTa
                              : branch.address
                            : t(
                                'Hebron Ministries have multiple branch churches located in both Tamil Nadu and Andhra Pradesh.',
                                'தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் ஆகிய இரு மாநிலங்களிலும் எபிரோன் ஊழியங்களின் பல கிளைத் திருச்சபைகள் உள்ளன.'
                              )}
                        </p>
                        {branch.isCustom && (branch.phone || branch.serviceTimingPlaceholder) && (
                          <div className="mt-3 space-y-1 font-tamil text-xs text-slate-500 dark:text-slate-300">
                            {branch.serviceTimingPlaceholder && (
                              <p>
                                {lang === 'ta'
                                  ? branch.serviceTimingPlaceholderTa
                                  : branch.serviceTimingPlaceholder}
                              </p>
                            )}
                            {branch.phone && <p>{branch.phone}</p>}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-6 sm:p-8 dark:border-[#F4B41A]/30 dark:bg-[#081636]">
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#0B1E47] dark:text-white">
                        {t('Branch Church Locations', 'கிளை சபை இடங்கள்')}
                      </h3>
                    </div>
                  </div>
                </div>
              )}

              {/* Tamil Nadu & Andhra Pradesh Branch Churches */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/80 p-5 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                  <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-[#F4B41A]">
                    {t('Tamil Nadu', 'தமிழ்நாடு')}
                  </h3>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 font-tamil text-sm text-slate-700 dark:text-slate-200">
                    {regionalBranches
                      .filter((b) => {
                        const c = `${b.city || ''} ${b.cityTa || ''}`.toLowerCase();
                        return !(c.includes('andhra') || c.includes('ஆந்திர'));
                      })
                      .map((b) => (
                        <li key={b.id}>
                          {lang === 'ta' && b.nameTa ? b.nameTa : b.name}
                        </li>
                      ))}
                  </ol>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/80 p-5 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                  <h3 className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-[#F4B41A]">
                    {t('Andhra Pradesh', 'ஆந்திரப் பிரதேசம்')}
                  </h3>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 font-tamil text-sm text-slate-700 dark:text-slate-200">
                    {regionalBranches
                      .filter((b) => {
                        const c = `${b.city || ''} ${b.cityTa || ''}`.toLowerCase();
                        return c.includes('andhra') || c.includes('ஆந்திர');
                      })
                      .map((b) => (
                        <li key={b.id}>
                          {lang === 'ta' && b.nameTa ? b.nameTa : b.name}
                        </li>
                      ))}
                  </ol>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 font-tamil text-xs text-slate-500 dark:border-[#F4B41A]/20 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <PlusCircle className="h-4 w-4 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                <span>
                  {t(
                    'Contact church office for additional branch fellowship locations',
                    'மேலும் கிளை சபை விவரங்களுக்கு சபை அலுவலகத்தைத் தொடர்பு கொள்ளவும்'
                  )}
                </span>
              </span>
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="font-semibold text-[#1B5CE6] transition-colors duration-200 hover:text-[#0B1E47] dark:text-[#F4B41A] dark:hover:text-white"
              >
                {t('Contact Main Sanctuary →', 'பிரதான ஆலயத்தைத் தொடர்பு கொள்ள →')}
              </button>
            </div>
          </div>
        </StaggerGrid>
        )}
      </div>
    </section>
  );
}
