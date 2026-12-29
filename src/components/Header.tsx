import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  Check,
  ChevronDown,
  Menu,
  Palette,
  Phone,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation, type PageId } from '../context/NavigationContext';
import { useTheme, type AppearancePreset } from '../context/ThemeContext';
import { CHURCH_INFO, CHURCH_LOGO } from '../data/churchData';

const NAV_ITEMS: Array<{
  id: PageId;
  href: string;
  en: string;
  ta: string;
}> = [
  { id: 'home', href: '/', en: 'Home', ta: 'முகப்பு' },
  { id: 'about', href: '/about', en: 'About Us', ta: 'எங்களைப் பற்றி' },
  { id: 'services', href: '/services', en: 'Services', ta: 'ஆராதனை' },
  { id: 'ministries', href: '/ministries', en: 'Ministries', ta: 'ஊழியங்கள்' },
  { id: 'branches', href: '/branches', en: 'Branch Churches', ta: 'கிளை சபைகள்' },
  { id: 'publications', href: '/publications', en: 'Books & Magazine', ta: 'நூல்கள் & இதழ்' },
  { id: 'contact', href: '/contact', en: 'Contact Us', ta: 'தொடர்பு' },
];

const APPEARANCE_OPTIONS: Array<{
  id: AppearancePreset;
  nameEn: string;
  nameTa: string;
  descEn: string;
  descTa: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: 'theme4',
    nameEn: 'Theme 4 · Classic White & Blue',
    nameTa: 'தீம் 4 · வெள்ளை & நீலம்',
    descEn: 'Daylight blue & gold sanctuary theme',
    descTa: 'பகல் நீலம் & தங்கத் தோற்றம்',
    swatchBg: '#FFFFFF',
    swatchAccent: '#1D4E89',
  },
  {
    id: 'theme5',
    nameEn: 'Theme 5 · Deep Navy & Gold',
    nameTa: 'தீம் 5 · ஆழ்நீலம் & தங்கம்',
    descEn: 'Rich navy & golden sanctuary theme',
    descTa: 'ஆழ்நீல ஆலயத் தோற்றம்',
    swatchBg: '#10234F',
    swatchAccent: '#E5B52E',
  },
];

function AppearanceDropdown({ align = 'right' }: { align?: 'left' | 'right' }) {
  const { lang, t } = useLanguage();
  const { appearancePreset, setAppearancePreset } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative z-50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('Appearance theme settings', 'தோற்றம் (Appearance) தேர்வு')}
        className="inline-flex h-7 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 font-tamil text-[11px] font-semibold text-[#10234F] shadow-xs transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] sm:h-8 sm:gap-1.5 sm:px-3 dark:border-[#E5B52E]/35 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:border-[#E5B52E]"
      >
        <Palette
          className="h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
          aria-hidden="true"
        />
        <span>{t('Appearance', 'தோற்றம்')}</span>
        <span className="rounded bg-[#1D4E89]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
          {appearancePreset === 'theme4' ? 'T4' : 'T5'}
        </span>
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={t('Choose Appearance Theme', 'தோற்றத் தீம் தேர்வு')}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`absolute ${
              align === 'left' ? 'left-0' : 'right-0'
            } z-50 mt-2 w-[272px] max-w-[calc(100vw-1.25rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl sm:w-80 dark:border-[#E5B52E]/35 dark:bg-[#172B4D]`}
          >
            <p className="px-3 py-1.5 font-tamil text-[10px] font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Select Appearance', 'தோற்றத்தைத் தேர்ந்தடுக்கவும்')}
            </p>
            {APPEARANCE_OPTIONS.map((opt) => {
              const active = appearancePreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setAppearancePreset(opt.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-[#1D4E89]/10 text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]'
                      : 'text-[#10234F] hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-300 shadow-xs"
                      style={{ backgroundColor: opt.swatchBg }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: opt.swatchAccent }}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-tamil text-xs font-bold">
                        {lang === 'ta' ? opt.nameTa : opt.nameEn}
                      </p>
                      <p className="truncate font-tamil text-[10px] opacity-75">
                        {lang === 'ta' ? opt.descTa : opt.descEn}
                      </p>
                    </div>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LanguageSwitcherControl({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('Change language', 'மொழியை மாற்றவும்')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-slate-200 bg-[#F5F7FA] p-0.5 dark:border-[#E5B52E]/30 dark:bg-[#172B4D]"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold leading-tight transition-colors whitespace-nowrap shrink-0 xl:px-2.5 xl:text-[11px] ${
          lang === 'en'
            ? 'bg-[#1D4E89] text-white shadow-xs dark:bg-[#E5B52E] dark:text-[#10234F]'
            : 'text-slate-700 hover:text-[#1D4E89] dark:text-slate-200 dark:hover:text-[#E5B52E]'
        }`}
      >
        {compact ? (
          <>
            <span className="hidden min-[360px]:inline">English</span>
            <span className="min-[360px]:hidden">EN</span>
          </>
        ) : (
          <>
            <span className="hidden 2xl:inline">English</span>
            <span className="2xl:hidden">EN</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => setLang('ta')}
        aria-pressed={lang === 'ta'}
        className={`font-tamil rounded-full px-2 py-0.5 text-[10.5px] font-semibold leading-tight transition-colors whitespace-nowrap shrink-0 xl:px-2.5 xl:text-[11px] ${
          lang === 'ta'
            ? 'bg-[#1D4E89] text-white shadow-xs dark:bg-[#E5B52E] dark:text-[#10234F]'
            : 'text-slate-700 hover:text-[#1D4E89] dark:text-slate-200 dark:hover:text-[#E5B52E]'
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
}

export function Header() {
  const { lang, t } = useLanguage();
  const { currentPage, navigateTo } = useNavigation();
  const { appearancePreset, setAppearancePreset } = useTheme();
  const { siteSettings } = useChurchContent();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    page: PageId | string,
    closeMobile = false
  ) => {
    e.preventDefault();
    if (closeMobile) {
      setMobileMenuOpen(false);
    }
    navigateTo(page);
  };

  return (
    <header className="sticky top-0 z-40 transform-gpu border-b border-slate-200/85 bg-[#FFFFFF]/96 shadow-[0_4px_20px_-10px_rgba(16,35,79,0.14)] backdrop-blur-md transition-colors duration-200 dark:border-[#E5B52E]/25 dark:bg-[#10234F]/96">
      {/* Row 1: Official Crest + Complete Ministry Name + Primary Actions */}
      <div className="relative z-30 flex min-h-[56px] w-full items-center justify-between gap-1.5 px-2.5 py-2 min-[360px]:gap-2 min-[360px]:px-3 sm:min-h-[72px] sm:px-6 lg:h-[82px] lg:px-10 xl:px-14">
        {/* Official Church Logo + Complete Non-Truncating HEBRON MINISTRIES Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, 'home', mobileMenuOpen)}
          className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap focus-visible:rounded-md min-[360px]:gap-2 sm:gap-3.5"
          aria-label="Hebron Ministries | Hebron Castle Church Home"
        >
          <span className="flex h-7 shrink-0 items-center justify-center transition-transform duration-200 ease-editorial group-hover:scale-105 min-[360px]:h-8 min-[390px]:h-9 sm:h-12 lg:h-14">
            {!logoFailed ? (
              <img
                src={siteSettings.churchLogoImage || CHURCH_LOGO.src}
                alt={CHURCH_LOGO.alt}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-auto object-contain"
              />
            ) : (
              <span className="font-display text-sm font-bold tracking-tight text-[#D49B00] dark:text-[#E5B52E]">
                HC
              </span>
            )}
          </span>
          <span className="church-wordmark shrink-0 whitespace-nowrap text-[12.5px] font-bold leading-none tracking-[0.01em] min-[360px]:text-[15px] min-[360px]:tracking-[0.015em] min-[390px]:text-[16.5px] min-[414px]:text-[17.5px] sm:text-[26px] md:text-[30px] lg:text-[36px] xl:text-[42px]">
            {siteSettings.churchName || CHURCH_INFO.name}
          </span>
        </a>

        {/* Utility Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={CHURCH_INFO.address.phoneHref}
            aria-label={t('Call church office', 'திருச்சபையை அழைக்க')}
            title={CHURCH_INFO.address.phoneDisplay}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#10234F] transition-colors hover:border-[#1D4E89] hover:bg-[#F5F7FA] hover:text-[#1D4E89] 2xl:inline-flex dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:border-[#E5B52E]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          {/* Desktop Appearance & Language Controls (moved cleanly to mobile sub-row below < lg so HEBRON MINISTRIES never truncates) */}
          <div className="hidden items-center gap-2 lg:flex">
            <AppearanceDropdown align="right" />
            <LanguageSwitcherControl />
          </div>

          {/* Maroon Red Offering CTA Button (Visible & unobstructed across 320px Mobile -> Desktop) */}
          <a
            href="/offering"
            onClick={(e) => handleNavClick(e, 'offering', mobileMenuOpen)}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-[#8B1E3F] bg-[#8B1E3F] px-2.5 font-tamil text-[10.5px] font-bold text-white shadow-sm shadow-[#8B1E3F]/25 transition-all duration-200 ease-editorial hover:border-[#781D3A] hover:bg-[#781D3A] focus-visible:ring-2 focus-visible:ring-[#E5B52E] active:scale-[0.98] whitespace-nowrap shrink-0 min-[360px]:h-8 min-[360px]:px-3 min-[360px]:text-[11px] xl:px-4 xl:text-xs"
          >
            <span>{t('Offering', 'காணிக்கை')}</span>
          </a>

          {/* Register CTA Button (Tablet >= 640px & Desktop; inside Hamburger Drawer on narrow phones) */}
          <a
            href="/membership"
            onClick={(e) => handleNavClick(e, 'membership', mobileMenuOpen)}
            className="hidden h-8 items-center gap-1.5 rounded-full border border-[#E5B52E] bg-[#E5B52E] px-3 font-tamil text-[11px] font-bold text-[#10234F] shadow-xs transition-all duration-200 ease-editorial hover:border-[#D4A017] hover:bg-[#D4A017] active:scale-[0.98] whitespace-nowrap shrink-0 sm:inline-flex xl:px-4 xl:text-xs"
          >
            <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('Register', 'பதிவு')}</span>
          </a>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#10234F] transition-colors hover:border-[#1D4E89] hover:bg-[#F5F7FA] hover:text-[#1D4E89] sm:h-9 sm:w-9 lg:hidden dark:border-[#E5B52E]/35 dark:bg-[#172B4D] dark:text-[#E5B52E]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Row 2: Reorganized Secondary Controls (Appearance + Language Switcher) */}
      <div className="relative z-20 flex items-center justify-between gap-2 border-t border-slate-200/70 bg-[#F5F7FA]/95 px-2.5 py-1.5 min-[360px]:px-3 sm:px-6 lg:hidden dark:border-[#E5B52E]/20 dark:bg-[#172B4D]/95">
        <AppearanceDropdown align="left" />
        <LanguageSwitcherControl compact />
      </div>

      {/* Desktop Single-Line Primary Navigation Bar (No Prayer Altar, No Admin) */}
      <nav
        aria-label="Primary navigation"
        className="relative z-10 hidden border-t border-slate-200/75 bg-[#F5F7FA]/90 px-6 lg:block lg:px-10 xl:px-14 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]/90"
      >
        <div className="flex h-11 items-center justify-center gap-6 xl:gap-9">
          {NAV_ITEMS.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.id)}
                className={`group relative py-2 font-tamil text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#10234F] dark:text-[#E5B52E]'
                    : 'text-[#10234F] hover:text-[#1D4E89] dark:text-slate-100 dark:hover:text-[#E5B52E]'
                }`}
              >
                {lang === 'ta' ? link.ta : link.en}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2.5px] origin-center rounded-full bg-[#E5B52E] transition-transform duration-200 ease-editorial dark:bg-[#E5B52E] ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-slate-200 bg-[#FFFFFF] text-[#10234F] lg:hidden dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-slate-100"
          >
            <div className="w-full space-y-1 px-4 py-4 sm:px-6">
              {NAV_ITEMS.map((link) => {
                const isActive = currentPage === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id, true)}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl px-3.5 py-2 font-tamil text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#1D4E89]/10 font-bold text-[#1D4E89] dark:bg-[#172B4D] dark:text-[#E5B52E]'
                        : 'text-[#10234F] hover:bg-[#F5F7FA] dark:text-slate-100 dark:hover:bg-[#172B4D]/70'
                    }`}
                  >
                    <span>{lang === 'ta' ? link.ta : link.en}</span>
                    {isActive && (
                      <span className="text-xs font-semibold text-[#1D4E89] dark:text-[#E5B52E]">
                        {t('Current', 'தற்போது')}
                      </span>
                    )}
                  </a>
                );
              })}

              {/* Theme 4 / Theme 5 Switcher inside Mobile Menu */}
              <div className="mt-2 rounded-2xl border border-slate-200 bg-[#F5F7FA] p-3 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
                <p className="font-tamil text-[11px] font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                  {t('Appearance Theme', 'தோற்றத் தீம்')}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {APPEARANCE_OPTIONS.map((opt) => {
                    const active = appearancePreset === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAppearancePreset(opt.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-tamil text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1D4E89] bg-[#1D4E89] text-white dark:border-[#E5B52E] dark:bg-[#E5B52E] dark:text-[#10234F]'
                            : 'border-slate-200 bg-white text-[#10234F] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200'
                        }`}
                      >
                        <span>
                          {opt.id === 'theme4'
                            ? t('Theme 4', 'தீம் 4')
                            : t('Theme 5', 'தீம் 5')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2.5">
                <a
                  href="/offering"
                  onClick={(e) => handleNavClick(e, 'offering', true)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#8B1E3F] bg-[#8B1E3F] px-4 py-2 font-tamil text-sm font-bold text-white transition-colors hover:border-[#781D3A] hover:bg-[#781D3A]"
                >
                  <span>{t('Offering', 'காணிக்கை')}</span>
                </a>
                <a
                  href="/membership"
                  onClick={(e) => handleNavClick(e, 'membership', true)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E5B52E] px-4 py-2 font-tamil text-sm font-bold text-[#10234F] transition-colors hover:bg-[#D4A017]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Register', 'பதிவு')}</span>
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
