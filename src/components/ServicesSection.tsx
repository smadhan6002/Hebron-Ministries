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
  Radio,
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
] as const;

type LanguageFilter = (typeof LANGUAGE_FILTERS)[number];

const FILTER_LABELS_TA: Record<LanguageFilter, string> = {
  'All Services': 'அனைத்து ஆராதனைகள்',
  'Tamil & Telugu': 'தமிழ் & தெலுங்கு',
  Tamil: 'தமிழ்',
  'Tamil & English': 'தமிழ் & ஆங்கிலம்',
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
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#0B1E47]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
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
                    'Join our congregation in Nungambakkam, Chennai for reverent praise, prayer, and exposition of Scripture across three Sunday worship gatherings.',
                    'சென்னை நுங்கம்பாக்கத்தில் மூன்று ஞாயிறு ஆராதனைகளில் பயபக்தியான துதி, ஜெபம் மற்றும் தேவ வசன போதனையில் எங்களுடன் இணையுங்கள்.'
                  )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowVisitPlanner((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#F4B41A] bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#0B1E47] transition-all duration-200 ease-editorial hover:bg-slate-50 hover:text-[#1B5CE6] active:scale-[0.98] whitespace-nowrap dark:border-[#F4B41A]/50 dark:bg-[#10285A] dark:text-[#F4B41A] dark:hover:bg-[#F4B41A] dark:hover:text-[#0B1E47]"
              >
                <MapPin className="h-4 w-4 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                <span>
                  {showVisitPlanner
                    ? t('Hide Visit Info', 'முகவரியை மறைக்க')
                    : t('Plan Your Visit', 'வருகையைத் திட்டமிடுங்கள்')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('sermons')}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-5 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm shadow-amber-500/25 transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98] whitespace-nowrap"
              >
                <Radio className="h-4 w-4" aria-hidden="true" />
                <span>{t('Sunday Service Live', 'ஞாயிறு ஆராதனை நேரலை')}</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Sanctuary Choir Visual Showcase + Interactive Language Filter */}
        <Reveal delay={0.06} className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-20px_rgba(11,30,71,0.12)] dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative aspect-[16/9] overflow-hidden bg-[#0B1E47] lg:col-span-7 lg:aspect-auto lg:min-h-[300px]">
                <RevealMedia parallax className="h-full w-full">
                  {!choirImgFailed ? (
                    <img
                      src={SANCTUARY_VISUALS.choir.src}
                      alt={SANCTUARY_VISUALS.choir.alt}
                      loading="eager"
                      referrerPolicy="no-referrer"
                      onError={() => setChoirImgFailed(true)}
                      className="h-full w-full object-cover transition-transform duration-700 ease-editorial hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#081636] p-8 text-[#F4B41A]">
                      <span className="font-display text-xl font-semibold">
                        Hebron Castle Church Sanctuary
                      </span>
                    </div>
                  )}
                </RevealMedia>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Filter by Language', 'மொழி வாரியாகப் பார்க்க')}
                  </p>
                  <h3 className="mt-1.5 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] dark:text-white">
                    {t(
                      'Worship in Tamil, Telugu & English',
                      'தமிழ், தெலுங்கு & ஆங்கிலத்தில் ஆராதனை'
                    )}
                  </h3>
                  <p className="mt-2.5 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'Select a language congregation below to view Sunday service timings and worship details at our Nungambakkam sanctuary.',
                      'கீழே உள்ள மொழிப் பிரிவைத் தேர்ந்தெடுத்து நுங்கம்பாக்கம் ஆலய ஞாயிறு ஆராதனை நேரங்கள் மற்றும் விவரங்களைப் பார்க்கவும்.'
                    )}
                  </p>

                  <div
                    role="tablist"
                    aria-label={t(
                      'Filter Sunday services by language',
                      'ஞாயிறு ஆராதனைகளை மொழி வாரியாகப் பிரிக்கவும்'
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
                              ? 'bg-[#F4B41A] text-[#0B1E47] shadow-sm'
                              : 'border border-slate-200 bg-[#F8FAFC] text-[#0B1E47] hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200 dark:hover:border-[#F4B41A]'
                          }`}
                        >
                          {lang === 'ta' ? FILTER_LABELS_TA[filterLang] : filterLang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showVisitPlanner && (
                  <div className="mt-6 rounded-2xl border border-slate-300 bg-[#F8FAFC] p-4 dark:border-[#F4B41A]/30 dark:bg-[#081636]">
                    <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-200"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold tabular-nums text-[#0B1E47] transition-colors hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                        <span>{CHURCH_INFO.address.phoneDisplay}</span>
                      </a>
                      <a
                        href={CHURCH_INFO.address.mapsQueryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#F4B41A] px-3.5 py-1.5 font-tamil text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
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

        <Reveal delay={0.08} className="mt-8">
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <div className="divide-y divide-amber-100 dark:divide-[#F4B41A]/15">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="group flex flex-col justify-between gap-5 p-6 transition-colors duration-200 hover:bg-[#FFFFFF] sm:p-7 lg:flex-row lg:items-center dark:hover:bg-[#0B1E47]/40"
                >
                  <div className="flex items-start gap-4 lg:max-w-2xl">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-[#1B5CE6] transition-colors duration-200 group-hover:bg-[#F4B41A] group-hover:text-[#0B1E47] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                      <Church className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                          {service.id === 'service-1' && siteSettings.service1Label
                            ? siteSettings.service1Label
                            : service.id === 'service-2' && siteSettings.service2Label
                              ? siteSettings.service2Label
                              : service.id === 'service-3' && siteSettings.service3Label
                                ? siteSettings.service3Label
                                : lang === 'ta'
                                  ? service.serviceLabelTa
                                  : service.serviceLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-0.5 font-tamil text-xs font-semibold text-[#1B5CE6] dark:bg-[#0B1E47] dark:text-[#F4B41A]">
                          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{lang === 'ta' ? service.languagesTa : service.languages}</span>
                        </span>
                      </div>
                      <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {service.id === 'service-1' && siteSettings.service1Note
                          ? siteSettings.service1Note
                          : service.id === 'service-2' && siteSettings.service2Note
                            ? siteSettings.service2Note
                            : service.id === 'service-3' && siteSettings.service3Note
                              ? siteSettings.service3Note
                              : lang === 'ta'
                                ? service.noteTa
                                : service.note}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 transition-colors duration-200 group-hover:border-[#F4B41A] lg:min-w-[230px] dark:border-[#F4B41A]/25 dark:bg-[#081636]">
                    <p className="font-tamil text-[11px] font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                      {t('Sunday Timing', 'ஞாயிறு நேரம்')}
                    </p>
                    <div className="mt-1 flex items-center gap-2 font-tamil text-base font-bold tabular-nums text-[#0B1E47] dark:text-white">
                      <Clock className="h-4 w-4 shrink-0 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                      <span>
                        {service.id === 'service-1' && siteSettings.service1Timing
                          ? siteSettings.service1Timing
                          : service.id === 'service-2' && siteSettings.service2Timing
                            ? siteSettings.service2Timing
                            : service.id === 'service-3' && siteSettings.service3Timing
                              ? siteSettings.service3Timing
                              : lang === 'ta'
                                ? service.timingPlaceholderTa
                                : service.timingPlaceholder}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
