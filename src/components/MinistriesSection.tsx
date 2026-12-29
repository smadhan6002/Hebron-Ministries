import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  Crown,
  Flame,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Home,
  Instagram,
  Library,
  Radio,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Sun,
  Upload,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import {
  CATEGORY_LABELS_TA,
  CATEGORY_VISUALS,
  MINISTRIES,
  MINISTRY_CATEGORIES,
  type MinistryCategory,
  type MinistryItem,
} from '../data/churchData';
import { refreshScrollTriggers } from '../lib/gsapConfig';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

function MinistryIcon({ iconKey }: { iconKey: MinistryItem['iconKey'] }) {
  const props = { className: 'h-5 w-5', 'aria-hidden': true as const };
  switch (iconKey) {
    case 'radio':
      return <Radio {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'scroll':
      return <ScrollText {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'home':
      return <Home {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'hand-heart':
      return <HandHeart {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'crown':
      return <Crown {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'heart-pulse':
      return <HeartPulse {...props} />;
    case 'helping-hand':
      return <HeartHandshake {...props} />;
    case 'library':
      return <Library {...props} />;
  }
}

export function MinistriesSection() {
  const { lang, t } = useLanguage();
  const { siteSettings } = useChurchContent();
  const { navigateTo } = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState<MinistryCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMinistry, setActiveMinistry] = useState<MinistryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    refreshScrollTriggers();
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    if (!activeMinistry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMinistry(null);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeMinistry]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleMinistries = MINISTRIES.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.nameTa.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      (item.associationNote?.toLowerCase().includes(normalizedQuery) ?? false);
    return matchesCategory && matchesSearch;
  });

  const featuredVisualMinistries = visibleMinistries.filter((m) => Boolean(m.image));
  const directoryMinistries = visibleMinistries.filter((m) => !m.image);

  const activeCategoryVisual = activeMinistry
    ? CATEGORY_VISUALS[activeMinistry.category]
    : null;

  return (
    <section
      id="ministries"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Departments of the House', 'ஆலய ஊழியப் பிரிவுகள்')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
              {siteSettings.ministriesPageHeading || t('Our Ministries', 'எங்கள் ஊழியங்கள்')}
            </h1>
            <GoldRule className="mx-auto mt-4" />
            <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {siteSettings.ministriesPageIntro ||
                t(
                  'Explore all ministries across worship, Bible study, prayer fellowships, youth armies, compassionate care, and Christian outreach.',
                  'ஆராதனை, வேத பாடம், ஜெப ஐக்கியங்கள், வாலிபர் சேனைகள், மருத்துவமனை மற்றும் அக்கறை ஊழியங்கள் அனைத்தையும் காண்க.'
                )}
            </p>
          </div>
        </Reveal>

        {/* Interactive Category Tabs + Live Search Input */}
        <div className="mt-8 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-4 lg:flex-row lg:items-center dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
          <div
            role="tablist"
            aria-label={t('Filter church ministries by category', 'ஊழியங்களை வகைப்படுத்தவும்')}
            className="flex flex-wrap items-center gap-2"
          >
            {MINISTRY_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] rounded-full px-4 py-1.5 font-tamil text-xs font-semibold transition-all duration-200 ease-editorial active:scale-[0.98] whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#1D4E89] text-white shadow-sm dark:bg-[#E5B52E] dark:text-[#10234F]'
                      : 'border border-slate-200 bg-white text-[#10234F] hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200 dark:hover:border-[#E5B52E]'
                  }`}
                >
                  {lang === 'ta' ? CATEGORY_LABELS_TA[category] : category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1D4E89] dark:text-[#E5B52E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                `Search ${MINISTRIES.length} ministries...`,
                `${MINISTRIES.length} ஊழியங்களைத் தேடுக...`
              )}
              aria-label={t('Search ministries', 'ஊழியங்களைத் தேடுக')}
              className="w-full rounded-full border border-slate-200 bg-white py-2 pr-4 pl-10 font-tamil text-sm text-[#10234F] transition-colors placeholder:text-slate-400 focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-100"
            />
          </div>
        </div>

        {/* Visual Featured Ministries Grid */}
        {featuredVisualMinistries.length > 0 && (
          <StaggerGrid
            depsKey={`featured-${selectedCategory}-${normalizedQuery}`}
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {featuredVisualMinistries.map((ministry) => {
              const useUnCroppedFrame = Boolean(ministry.isPosterGraphic) || ministry.id === 'gideon-army';
              return (
                <article
                  key={ministry.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1D4E89]/15 bg-white shadow-sm transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:border-[#1D4E89] hover:shadow-lg dark:border-[#E5B52E]/20 dark:bg-[#172B4D] dark:hover:border-[#E5B52E]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveMinistry(ministry)}
                    className={`relative flex w-full items-center justify-center overflow-hidden text-left ${
                      useUnCroppedFrame
                        ? 'aspect-[4/3] bg-[#F5F7FA] p-2 sm:aspect-[16/11] dark:bg-[#0C1B3D]'
                        : 'aspect-[16/10] bg-[#10234F]'
                    }`}
                  >
                    {!failedImages[ministry.id] && ministry.image ? (
                      <img
                        src={ministry.image}
                        alt={ministry.imageAlt || ministry.name}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [ministry.id]: true }))
                        }
                        className={`h-full w-full transition-transform duration-500 ease-editorial group-hover:scale-[1.03] ${
                          useUnCroppedFrame ? 'object-contain' : 'object-cover object-center'
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F5F7FA] text-[#1D4E89] dark:bg-[#0C1B3D] dark:text-[#E5B52E]">
                        <MinistryIcon iconKey={ministry.iconKey} />
                        <span className="mt-2 font-display text-base font-semibold">
                          {lang === 'ta' ? ministry.nameTa : ministry.name}
                        </span>
                      </div>
                    )}
                    {ministry.isHistoricalPoster && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#10234F]/85 px-2.5 py-0.5 font-tamil text-[10px] font-semibold text-[#E5B52E] backdrop-blur-xs">
                        {t('Poster Record', 'சுவரொட்டி பதிவு')}
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                          {lang === 'ta'
                            ? CATEGORY_LABELS_TA[ministry.category]
                            : ministry.category}
                        </p>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#1D4E89] transition-colors duration-200 group-hover:bg-[#1D4E89] group-hover:text-white dark:bg-[#10234F] dark:text-[#E5B52E]">
                          <MinistryIcon iconKey={ministry.iconKey} />
                        </span>
                      </div>
                      <h3 className="mt-2 font-tamil font-display text-xl font-bold text-[#10234F] dark:text-white">
                        {lang === 'ta' ? ministry.nameTa : ministry.name}
                      </h3>
                      {ministry.associationNote && (
                        <p className="mt-1 font-tamil text-xs font-semibold text-[#1D4E89] dark:text-[#E5B52E]">
                          {lang === 'ta' ? ministry.associationNoteTa : ministry.associationNote}
                        </p>
                      )}
                      <p className="mt-2.5 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {lang === 'ta'
                          ? ministry.descriptionPlaceholderTa
                          : ministry.descriptionPlaceholder}
                      </p>

                      {((lang === 'ta' ? ministry.timingsTa : ministry.timings)?.length ?? 0) > 0 && (
                        <div className="mt-3.5 space-y-1.5 rounded-xl border border-[#1D4E89]/15 bg-[#F5F7FA] px-3.5 py-2.5 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                          {(lang === 'ta' ? ministry.timingsTa : ministry.timings)?.map(
                            (slot, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2 font-tamil text-xs font-semibold tabular-nums text-[#10234F] dark:text-slate-100"
                              >
                                <Clock
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                  aria-hidden="true"
                                />
                                <span>{slot}</span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-[#E5B52E]/15 dark:text-slate-300">
                      <div className="flex flex-wrap items-center gap-2">
                        {ministry.youtubePlaylistUrl && (
                          <a
                            href={ministry.youtubePlaylistUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4E89] px-3 py-1.5 font-tamil text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                          >
                            <Youtube className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{t('Watch Playlist', 'பிளேலிஸ்ட் காண்க')}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        {ministry.instagramUrl && (
                          <a
                            href={ministry.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#1D4E89]/20 bg-[#F5F7FA] px-3 py-1.5 font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89] hover:text-white dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
                          >
                            <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('Instagram', 'இன்ஸ்டாகிராம்')}</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}

                        {!ministry.youtubePlaylistUrl && !ministry.instagramUrl && (
                          <span className="font-tamil text-slate-500 dark:text-slate-300">
                            {lang === 'ta'
                              ? CATEGORY_LABELS_TA[ministry.category]
                              : ministry.category}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveMinistry(ministry)}
                        className="inline-flex items-center gap-1 font-tamil font-semibold text-[#1D4E89] transition-colors duration-200 hover:text-[#10234F] dark:text-[#E5B52E] dark:hover:text-[#F4C438]"
                      >
                        <span>{t('View Details', 'விவரம் காண்க')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </StaggerGrid>
        )}

        {/* Structured Grid of Remaining Ministries */}
        {directoryMinistries.length > 0 && (
          <StaggerGrid
            depsKey={`dir-${selectedCategory}-${normalizedQuery}`}
            stagger={0.05}
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {directoryMinistries.map((ministry) => (
              <article
                key={ministry.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-[#1D4E89]/15 bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:border-[#1D4E89] hover:shadow-lg dark:border-[#E5B52E]/20 dark:bg-[#172B4D] dark:hover:border-[#E5B52E]"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1D4E89]/20 bg-[#F5F7FA] text-[#1D4E89] transition-all duration-200 ease-editorial group-hover:scale-105 group-hover:bg-[#1D4E89] group-hover:text-white dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-[#E5B52E]">
                      <MinistryIcon iconKey={ministry.iconKey} />
                    </span>
                    <span className="text-right font-tamil text-xs font-medium text-slate-500 dark:text-slate-300">
                      {lang === 'ta'
                        ? CATEGORY_LABELS_TA[ministry.category]
                        : ministry.category}
                    </span>
                  </div>

                  <h3 className="mt-4 font-tamil font-display text-xl font-bold text-[#10234F] dark:text-white">
                    {lang === 'ta' ? ministry.nameTa : ministry.name}
                  </h3>

                  {ministry.associationNote && (
                    <p className="mt-1 font-tamil text-xs font-semibold text-[#1D4E89] dark:text-[#E5B52E]">
                      {lang === 'ta' ? ministry.associationNoteTa : ministry.associationNote}
                    </p>
                  )}

                  <p className="mt-2.5 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {lang === 'ta'
                      ? ministry.descriptionPlaceholderTa
                      : ministry.descriptionPlaceholder}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs dark:border-[#E5B52E]/15">
                  <span className="font-tamil text-slate-500 dark:text-slate-300">
                    {lang === 'ta'
                      ? ministry.schedulePlaceholderTa
                      : ministry.schedulePlaceholder}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveMinistry(ministry)}
                    className="inline-flex shrink-0 items-center gap-1 font-tamil font-semibold text-[#1D4E89] transition-colors hover:text-[#10234F] dark:text-[#E5B52E]"
                  >
                    <span>{t('Details', 'விவரம்')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </StaggerGrid>
        )}

        {visibleMinistries.length === 0 && (
          <div className="mt-8 rounded-2xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-10 text-center dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <p className="font-tamil font-display text-xl font-semibold text-[#10234F] dark:text-white">
              {t('No matching ministries found', 'பொருத்தமான ஊழியங்கள் இல்லை')}
            </p>
            <p className="mt-2 font-tamil text-sm text-slate-600 dark:text-slate-300">
              {t(
                `Clear your search filter to browse all ${MINISTRIES.length} ministries of Hebron Castle Church.`,
                `அனைத்து ${MINISTRIES.length} ஊழியங்களையும் காண தேடல் வடிப்பானை மீட்டமைக்கவும்.`
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
            >
              {t('Reset Filters', 'அனைத்தையும் காட்டு')}
            </button>
          </div>
        )}

        {/* Participation Invitation Banner */}
        <Reveal delay={0.08} className="mt-12">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#E5B52E]/40 bg-[#10234F] px-6 py-8 text-center text-white sm:px-10 md:flex-row md:text-left dark:border-[#E5B52E]/35 dark:bg-[#172B4D]">
            <div className="max-w-2xl">
              <h3 className="font-tamil font-display text-2xl font-bold text-white">
                {t('Serve & Fellowship With Us', 'எங்களோடு இணைந்து சேவையும் ஐக்கியமும் செய்யுங்கள்')}
              </h3>
              <p className="mt-1.5 font-tamil text-sm leading-relaxed text-slate-200">
                {t(
                  'Every believer has a place in the body of Christ. Connect with our church office to join a prayer fellowship, youth army, or outreach ministry.',
                  'கிறிஸ்துவின் சரீரத்தில் ஒவ்வொரு விசுவாசிக்கும் ஓர் இடம் உண்டு. ஜெப ஐக்கியம், வாலிபர் சேனை அல்லது நற்செய்தி ஊழியத்தில் இணைய தொடர்பு கொள்ளுங்கள்.'
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#E5B52E] px-6 py-2.5 font-tamil text-sm font-bold text-[#10234F] shadow-sm transition-all duration-200 ease-editorial hover:bg-[#D4A017] active:scale-[0.98] whitespace-nowrap"
              >
                {t('Connect With Church Office', 'சபை அலுவலகத்தைத் தொடர்பு கொள்ள')}
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Interactive Ministry Detail Modal */}
      <AnimatePresence>
        {activeMinistry && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ministry-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10234F]/85 p-3 backdrop-blur-sm sm:p-5"
            onClick={() => setActiveMinistry(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5B52E]/30 bg-white shadow-2xl dark:bg-[#172B4D]"
            >
              {(() => {
                const useModalContain =
                  Boolean(activeMinistry.isPosterGraphic) || activeMinistry.id === 'gideon-army';
                return (
                  <div
                    className={`relative overflow-hidden ${
                      useModalContain
                        ? 'flex items-center justify-center bg-[#F5F7FA] p-3 sm:p-4 dark:bg-[#10234F]'
                        : 'aspect-[16/9] bg-[#10234F]'
                    }`}
                  >
                    <img
                      src={activeMinistry.image || activeCategoryVisual?.image}
                      alt={activeMinistry.imageAlt || activeCategoryVisual?.alt || activeMinistry.name}
                      referrerPolicy="no-referrer"
                      className={
                        useModalContain
                          ? 'max-h-[60vh] w-auto max-w-full rounded-xl object-contain'
                          : 'h-full w-full object-cover object-center'
                      }
                    />
                    {!useModalContain && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#10234F]/90 via-[#10234F]/25 to-transparent"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveMinistry(null)}
                      aria-label="Close ministry details"
                      className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#10234F]/75 text-white backdrop-blur-md transition-colors hover:bg-[#1D4E89] hover:text-white dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {!useModalContain && (
                      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                        <p className="font-tamil text-xs font-semibold tracking-wider text-[#E5B52E] uppercase">
                          {lang === 'ta'
                            ? CATEGORY_LABELS_TA[activeMinistry.category]
                            : activeMinistry.category}
                        </p>
                        <h3
                          id="ministry-modal-title"
                          className="mt-1 font-tamil font-display text-2xl font-bold text-white sm:text-3xl"
                        >
                          {lang === 'ta' ? activeMinistry.nameTa : activeMinistry.name}
                        </h3>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="p-6 sm:p-8">
                {(Boolean(activeMinistry.isPosterGraphic) || activeMinistry.id === 'gideon-army') && (
                  <div className="mb-3">
                    <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {lang === 'ta'
                        ? CATEGORY_LABELS_TA[activeMinistry.category]
                        : activeMinistry.category}
                    </p>
                    <h3
                      id="ministry-modal-title"
                      className="mt-1 font-tamil font-display text-2xl font-bold text-[#10234F] dark:text-white"
                    >
                      {lang === 'ta' ? activeMinistry.nameTa : activeMinistry.name}
                    </h3>
                  </div>
                )}

                {activeMinistry.isHistoricalPoster && (
                  <p className="mb-3 inline-flex rounded-full border border-[#E5B52E]/40 bg-[#F5F7FA] px-3 py-1 font-tamil text-[11px] font-semibold text-[#1D4E89] dark:bg-[#10234F] dark:text-[#E5B52E]">
                    {t(
                      'Historical Poster Information Preserved',
                      'முந்தைய நிகழ்வு சுவரொட்டி விவரம்'
                    )}
                  </p>
                )}

                {activeMinistry.associationNote && (
                  <p className="mb-3 font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {lang === 'ta'
                      ? activeMinistry.associationNoteTa
                      : activeMinistry.associationNote}
                  </p>
                )}

                <p className="font-tamil text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                  {lang === 'ta'
                    ? activeMinistry.descriptionPlaceholderTa
                    : activeMinistry.descriptionPlaceholder}
                </p>

                {((lang === 'ta' ? activeMinistry.timingsTa : activeMinistry.timings)?.length ??
                  0) > 0 && (
                    <div className="mt-5 rounded-2xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-4 font-tamil text-xs text-[#10234F] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200">
                      <p className="font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                        {t('Service Timings & Details', 'கூடுகை நேரம் & விவரங்கள்')}
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {(lang === 'ta' ? activeMinistry.timingsTa : activeMinistry.timings)?.map(
                          (slot, idx) => (
                            <div key={idx} className="flex items-start gap-2 font-semibold tabular-nums">
                              <Clock
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                                aria-hidden="true"
                              />
                              <span>{slot}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-[#E5B52E]/15">
                  {activeMinistry.youtubePlaylistUrl && (
                    <a
                      href={activeMinistry.youtubePlaylistUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                    >
                      <Youtube className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('Watch Playlist', 'பிளேலிஸ்ட் காண்க')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {activeMinistry.instagramUrl && (
                    <a
                      href={activeMinistry.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#1D4E89]/20 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-[#E5B52E]"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {t('Follow on Instagram', 'இன்ஸ்டாகிராமில் பின்தொடர')}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMinistry(null);
                      navigateTo('prayer-request');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#1D4E89]/20 bg-white px-4 py-2 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
                  >
                    {t('Submit Prayer Request', 'ஜெப விண்ணப்பம் சமர்ப்பிக்க')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMinistry(null);
                      navigateTo('contact');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#E5B52E] px-5 py-2 font-tamil text-xs font-bold text-[#10234F] transition-colors hover:bg-[#D4A017]"
                  >
                    {t('Enquire at Church Office', 'சபை அலுவலகத்தில் விசாரிக்க')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
