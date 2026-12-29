import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Church,
  Clock,
  Copy,
  Languages,
  MapPin,
  Phone,
  Sparkles,
  Video,
} from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import {
  CHURCH_INFO,
  SANCTUARY_VISUALS,
  SUNDAY_SERVICES,
} from '../data/churchData';
import { refreshScrollTriggers } from '../lib/gsapConfig';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

const LANGUAGE_FILTERS = [
  'All Services',
  'Tamil & Telugu',
  'Tamil',
  'Tamil & English',
  'All Congregations',
] as const;

type LanguageFilter = (typeof LANGUAGE_FILTERS)[number];

const FILTER_LABELS_TA: Record<LanguageFilter, string> = {
  'All Services': 'அனைத்து ஆராதனைகள்',
  'Tamil & Telugu': 'தமிழ் & தெலுங்கு',
  Tamil: 'தமிழ்',
  'Tamil & English': 'தமிழ் & ஆங்கிலம்',
  'All Congregations': 'சிறப்பு ஆராதனை',
};

export function ServicesSection() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { siteSettings } = useChurchContent();
  const [selectedLang, setSelectedLang] = useState<LanguageFilter>('All Services');
  const [showVisitPlanner, setShowVisitPlanner] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [choirImgFailed, setChoirImgFailed] = useState(false);

  useEffect(() => {
    refreshScrollTriggers();
  }, [selectedLang, showVisitPlanner]);

  const filteredServices =
    selectedLang === 'All Services'
      ? SUNDAY_SERVICES
      : SUNDAY_SERVICES.filter((s) => s.languages === selectedLang);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CHURCH_INFO.address.fullSingleLine);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2400);
    } catch {
      setCopiedAddress(false);
    }
  };

  return (
    <section
      id="services"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('Gather With Us', 'ஒன்றாகக் கூடுவோம்')}
              </p>
              <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
                {siteSettings.servicesHeading ||
                  t('Sunday Worship Services', 'ஞாயிறு ஆராதனைகள்')}
              </h1>
              <GoldRule className="mt-4" />
              <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {siteSettings.servicesIntro ||
                  t(
                    'Join our congregation in Nungambakkam, Chennai for reverent praise, prayer, healing, and exposition of Scripture across four Sunday worship gatherings.',
                    'சென்னை நுங்கம்பாக்கத்தில் நான்கு ஞாயிறு ஆராதனைகளில் பயபக்தியான துதி, ஜெபம், சுகமளித்தல் மற்றும் தேவ வசன போதனையில் எங்களுடன் இணையுங்கள்.'
                  )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowVisitPlanner((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#1D4E89]/30 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#1D4E89] transition-all duration-200 ease-editorial hover:bg-[#F5F7FA] active:scale-[0.98] whitespace-nowrap dark:border-[#E5B52E]/50 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
              >
                <MapPin className="h-4 w-4 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                <span>
                  {showVisitPlanner
                    ? t('Hide Visit Info', 'முகவரியை மறைக்க')
                    : t('Plan Your Visit', 'வருகையைத் திட்டமிடுங்கள்')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('sermons')}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] whitespace-nowrap dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#D4A017]"
              >
                <Video className="h-4 w-4" aria-hidden="true" />
                <span>{t('Watch Sermons', 'தேவ செய்திகளைக் காண்க')}</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Sanctuary Choir Visual Showcase + Filter */}
        <Reveal delay={0.06} className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-20px_rgba(16,35,79,0.12)] dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative aspect-[16/9] overflow-hidden bg-[#10234F] lg:col-span-7 lg:aspect-auto lg:min-h-[300px]">
                <RevealMedia parallax className="h-full w-full">
                  {!choirImgFailed ? (
                    <img
                      src={SANCTUARY_VISUALS.choir.src}
                      alt={SANCTUARY_VISUALS.choir.alt}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setChoirImgFailed(true)}
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-editorial hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#172B4D] p-8 text-[#E5B52E]">
                      <span className="font-display text-xl font-semibold">
                        Hebron Castle Church Sanctuary
                      </span>
                    </div>
                  )}
                </RevealMedia>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Filter Services', 'ஆராதனை பிரிவுகள்')}
                  </p>
                  <h2 className="mt-1.5 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] dark:text-white">
                    {t(
                      'Worship in Tamil, Telugu & English',
                      'தமிழ், தெலுங்கு & ஆங்கிலத்தில் ஆராதனை'
                    )}
                  </h2>
                  <p className="mt-2.5 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'Select a congregation below to view Sunday service timings at our Nungambakkam sanctuary, including our Sunday evening Special Miracle and Healing Service.',
                      'கீழே உள்ள பிரிவைத் தேர்ந்தெடுத்து நுங்கம்பாக்கம் ஆலய ஞாயிறு ஆராதனை நேரங்கள் மற்றும் ஞாயிறு மாலை சிறப்பு அற்புதம் மற்றும் குணமாக்கும் ஆராதனை விவரங்களைக் காண்க.'
                    )}
                  </p>

                  <div
                    role="tablist"
                    aria-label={t(
                      'Filter Sunday services',
                      'ஞாயிறு ஆராதனைகளைப் பிரிக்கவும்'
                    )}
                    className="mt-5 flex flex-wrap gap-2"
                  >
                    {LANGUAGE_FILTERS.map((filterLang) => {
                      const active = selectedLang === filterLang;
                      return (
                        <button
                          key={filterLang}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => setSelectedLang(filterLang)}
                          className={`rounded-full px-4 py-2 font-tamil text-xs font-semibold transition-all duration-200 ease-editorial whitespace-nowrap ${
                            active
                              ? 'bg-[#1D4E89] text-white shadow-sm dark:bg-[#E5B52E] dark:text-[#10234F]'
                              : 'border border-slate-200 bg-[#F5F7FA] text-[#0B1E47] hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200 dark:hover:border-[#E5B52E]'
                          }`}
                        >
                          {lang === 'ta' ? FILTER_LABELS_TA[filterLang] : filterLang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showVisitPlanner && (
                  <div className="mt-6 rounded-2xl border border-slate-300 bg-[#F5F7FA] p-4 dark:border-[#E5B52E]/30 dark:bg-[#10234F]">
                    <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Sanctuary Visit Details', 'ஆலய வருகை விவரங்கள்')}
                    </p>
                    <p className="mt-1.5 font-tamil text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {lang === 'ta'
                        ? CHURCH_INFO.address.linesTa.join(' ')
                        : CHURCH_INFO.address.fullSingleLine}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-slate-200"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                            <span>{t('Address Copied', 'நகலெடுக்கப்பட்டது')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('Copy Address', 'முகவரியை நகலெடு')}</span>
                          </>
                        )}
                      </button>
                      <a
                        href={CHURCH_INFO.address.phoneHref}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold tabular-nums text-[#0B1E47] transition-colors hover:border-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-slate-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                        <span>{CHURCH_INFO.address.phoneDisplay}</span>
                      </a>
                      <a
                        href={CHURCH_INFO.address.mapsQueryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#1D4E89] px-3.5 py-1.5 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
                      >
                        <span>{t('Directions', 'வழிகாட்டி')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        {/* All 4 Sunday Services */}
        <Reveal delay={0.08} className="mt-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredServices.map((service) => {
              const isService4 = service.id === 'service-4';
              const customLabel =
                service.id === 'service-1' && siteSettings.service1Label
                  ? siteSettings.service1Label
                  : service.id === 'service-2' && siteSettings.service2Label
                    ? siteSettings.service2Label
                    : service.id === 'service-3' && siteSettings.service3Label
                      ? siteSettings.service3Label
                      : lang === 'ta'
                        ? service.serviceLabelTa
                        : service.serviceLabel;
              const customTiming =
                service.id === 'service-1' && siteSettings.service1Timing
                  ? siteSettings.service1Timing
                  : service.id === 'service-2' && siteSettings.service2Timing
                    ? siteSettings.service2Timing
                    : service.id === 'service-3' && siteSettings.service3Timing
                      ? siteSettings.service3Timing
                      : lang === 'ta'
                        ? service.timingPlaceholderTa
                        : service.timingPlaceholder;
              const customNote =
                service.id === 'service-1' && siteSettings.service1Note
                  ? siteSettings.service1Note
                  : service.id === 'service-2' && siteSettings.service2Note
                    ? siteSettings.service2Note
                    : service.id === 'service-3' && siteSettings.service3Note
                      ? siteSettings.service3Note
                      : lang === 'ta'
                        ? service.noteTa
                        : service.note;

              return (
                <article
                  key={service.id}
                  className={`group flex flex-col justify-between gap-5 rounded-3xl border bg-white p-6 shadow-sm transition-[border-color,box-shadow] duration-200 hover:shadow-md sm:p-7 dark:bg-[#172B4D] ${
                    isService4
                      ? 'border-[#1D4E89]/35 ring-1 ring-[#1D4E89]/10 dark:border-[#E5B52E]/40'
                      : 'border-slate-200/90 hover:border-[#E5B52E] dark:border-[#E5B52E]/25'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#1D4E89] transition-colors duration-200 group-hover:bg-[#1D4E89] group-hover:text-white dark:bg-[#10234F] dark:text-[#E5B52E] dark:group-hover:bg-[#E5B52E] dark:group-hover:text-[#10234F]">
                      {isService4 ? (
                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Church className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <span className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                          {customLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1D4E89]/10 px-2.5 py-0.5 font-tamil text-xs font-semibold text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{lang === 'ta' ? service.languagesTa : service.languages}</span>
                        </span>
                      </div>
                      <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {customNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F5F7FA] px-4 py-3 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                    <p className="font-tamil text-[11px] font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Sunday', 'ஞாயிறு')}
                    </p>
                    <div className="flex items-center gap-2 font-tamil text-sm font-bold tabular-nums text-[#0B1E47] sm:text-base dark:text-white">
                      <Clock className="h-4 w-4 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                      <span>{customTiming}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
