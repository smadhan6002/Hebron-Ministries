import { useEffect, useState, type MouseEvent } from 'react';
import {
  HeartHandshake,
  Lock,
  Menu,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation, type PageId } from '../context/NavigationContext';
import { useTheme } from '../context/ThemeContext';
import { CHURCH_INFO, CHURCH_LOGO } from '../data/churchData';
import { PAGE_PATHS } from '../lib/seo';

const NAV_ITEMS: Array<{
  id: PageId;
  en: string;
  ta: string;
}> = [
  { id: 'home', en: 'Home', ta: 'முகப்பு' },
  { id: 'about', en: 'About Us', ta: 'எங்களைப் பற்றி' },
  { id: 'services', en: 'Services', ta: 'ஆராதனை' },
  { id: 'ministries', en: 'Ministries', ta: 'ஊழியங்கள்' },
  { id: 'publications', en: 'Books & Magazine', ta: 'நூல்கள் & இதழ்' },
  { id: 'membership', en: 'Membership', ta: 'அங்கத்துவம்' },
  { id: 'contact', en: 'Contact Us', ta: 'தொடர்பு' },
];

export function Header() {
  const { lang, setLang, t } = useLanguage();
  const { currentPage, navigateTo } = useNavigation();
  const { theme, toggleTheme } = useTheme();
  const { isAdminAuthenticated, siteSettings } = useChurchContent();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 ease-editorial ${
        scrolled
          ? 'border-slate-200/90 bg-[#FFFFFF]/95 shadow-[0_6px_24px_-12px_rgba(11,30,71,0.12)] backdrop-blur-md dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]/95'
          : 'border-slate-200/70 bg-[#FFFFFF] dark:border-[#F4B41A]/15 dark:bg-[#0B1E47]'
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-2 px-3 sm:h-20 sm:px-6 lg:h-[82px] lg:px-10 xl:px-14">
        {/* Zone 1: Frameless Transparent Crest + Prominent Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, 'home', mobileMenuOpen)}
          className="group flex min-w-0 items-center gap-2.5 whitespace-nowrap focus-visible:rounded-md sm:gap-3.5"
          aria-label="Hebron Castle Church Home"
        >
          <span className="flex h-10 shrink-0 items-center justify-center transition-transform duration-200 ease-editorial group-hover:scale-105 sm:h-12 lg:h-14">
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
              <span className="font-display text-sm font-bold tracking-tight text-[#1B5CE6] dark:text-[#F4B41A]">
                HC
              </span>
            )}
          </span>
          <span className="church-wordmark truncate text-[15px] font-bold leading-none tracking-[0.015em] sm:text-[32px] lg:text-[38px] xl:text-[44px]">
            {siteSettings.churchName || CHURCH_INFO.shortName}
          </span>
        </a>

        {/* Zone 3: Quick Utility Circles + Compact Language Switcher + Primary CTA + Admin Login */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 xl:gap-2">
          <a
            href={CHURCH_INFO.address.phoneHref}
            aria-label={t('Call church office', 'திருச்சபையை அழைக்க')}
            title={CHURCH_INFO.address.phoneDisplay}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-slate-50 hover:text-[#1B5CE6] 2xl:inline-flex dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-[#F4B41A] dark:hover:border-[#F4B41A]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? t('Switch to light mode', 'வெளிச்ச நிலைக்கு மாற்றவும்')
                : t('Switch to dark mode', 'இருண்ட நிலைக்கு மாற்றவும்')
            }
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-slate-50 hover:text-[#1B5CE6] sm:h-8 sm:w-8 dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-[#F4B41A] dark:hover:border-[#F4B41A]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {/* Compact Language Switcher */}
          <div
            role="group"
            aria-label={t('Change language', 'மொழியை மாற்றவும்')}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50/90 p-0.5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight transition-colors whitespace-nowrap shrink-0 xl:px-2 xl:text-[11px] ${
                lang === 'en'
                  ? 'bg-[#F4B41A] text-[#0B1E47] shadow-xs'
                  : 'text-slate-700 hover:text-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]'
              }`}
            >
              <span className="hidden 2xl:inline">English</span>
              <span className="2xl:hidden">EN</span>
            </button>
            <button
              type="button"
              onClick={() => setLang('ta')}
              aria-pressed={lang === 'ta'}
              className={`font-tamil rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight transition-colors whitespace-nowrap shrink-0 xl:px-2 xl:text-[11px] ${
                lang === 'ta'
                  ? 'bg-[#F4B41A] text-[#0B1E47] shadow-xs'
                  : 'text-slate-700 hover:text-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]'
              }`}
            >
              தமிழ்
            </button>
          </div>

          <a
            href="/offering"
            onClick={(e) => handleNavClick(e, 'offering')}
            className="hidden h-8 items-center gap-1.5 rounded-full border border-[#1B5CE6]/30 bg-white px-2.5 font-tamil text-[11px] font-bold text-[#1B5CE6] shadow-xs transition-all duration-200 ease-editorial hover:border-[#1B5CE6] hover:bg-[#1B5CE6] hover:text-white active:scale-[0.98] whitespace-nowrap shrink-0 md:inline-flex xl:px-3.5 xl:text-xs dark:border-[#F4B41A]/40 dark:bg-[#10285A] dark:text-[#F4B41A] dark:hover:bg-[#F4B41A] dark:hover:text-[#0B1E47]"
          >
            <span>{t('Offering', 'காணிக்கை')}</span>
          </a>

          <a
            href="/prayer-request"
            onClick={(e) => handleNavClick(e, 'prayer-request')}
            className="hidden h-8 items-center gap-1.5 rounded-full bg-[#F4B41A] px-2.5 font-tamil text-[11px] font-bold text-[#0B1E47] shadow-sm shadow-amber-500/25 transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98] whitespace-nowrap shrink-0 md:inline-flex xl:px-3.5 xl:text-xs"
          >
            <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('Prayer Request', 'ஜெப விண்ணப்பம்')}</span>
          </a>

          <a
            href="/admin"
            onClick={(e) => handleNavClick(e, 'admin')}
            aria-label={
              isAdminAuthenticated
                ? t('Admin Portal', 'நிர்வாகி பக்கம்')
                : t('Admin Login', 'நிர்வாகி உள்நுழைவு')
            }
            className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 font-tamil text-[10.5px] font-semibold transition-all duration-200 ease-editorial whitespace-nowrap shrink-0 sm:h-8 sm:gap-1.5 sm:px-2.5 sm:text-[11px] xl:px-3 xl:text-xs ${
              currentPage === 'admin'
                ? 'border-[#0B1E47] bg-[#0B1E47] text-[#F4B41A] shadow-xs dark:border-[#F4B41A] dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                : 'border-[#0B1E47]/20 bg-white text-[#0B1E47] hover:border-[#F4B41A] hover:bg-slate-50 hover:text-[#1B5CE6] dark:border-[#F4B41A]/35 dark:bg-[#10285A] dark:text-[#F4B41A] dark:hover:border-[#F4B41A] dark:hover:bg-[#163472]'
            }`}
          >
            {isAdminAuthenticated ? (
              <ShieldCheck className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            )}
            <span className="sm:hidden">{t('Admin', 'நிர்வாகி')}</span>
            <span className="hidden sm:inline 2xl:hidden">
              {isAdminAuthenticated ? t('Admin Portal', 'நிர்வாகி') : t('Admin Login', 'நிர்வாகி')}
            </span>
            <span className="hidden 2xl:inline">
              {isAdminAuthenticated
                ? t('Admin Portal', 'நிர்வாகி பக்கம்')
                : t('Admin Login', 'நிர்வாகி உள்நுழைவு')}
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] sm:h-9 sm:w-9 lg:hidden dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-[#F4B41A]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Zone 2: Dedicated Single-Line Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="hidden border-t border-slate-200/70 bg-[#F8FAFC]/60 px-6 lg:block lg:px-10 xl:px-14 dark:border-[#F4B41A]/15 dark:bg-[#081636]/70"
      >
        <div className="flex h-11 items-center justify-center gap-6 xl:gap-9">
          {NAV_ITEMS.map((link) => {
            const isActive = currentPage === link.id;

            return (
              <a
                key={link.id}
                href={PAGE_PATHS[link.id]}
                onClick={(e) => handleNavClick(e, link.id)}
                className={`group relative py-2 font-tamil text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#1B5CE6] dark:text-[#F4B41A]'
                    : 'text-[#0B1E47] hover:text-[#1B5CE6] dark:text-slate-200 dark:hover:text-[#F4B41A]'
                }`}
              >
                {lang === 'ta' ? link.ta : link.en}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2.5px] origin-center rounded-full bg-[#F4B41A] transition-transform duration-200 ease-editorial ${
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
            className="overflow-hidden border-t border-slate-200 bg-[#FFFFFF] text-[#0B1E47] lg:hidden dark:border-[#F4B41A]/20 dark:bg-[#0B1E47] dark:text-slate-100"
          >
            <div className="w-full space-y-1 px-4 py-4 sm:px-6">
              {NAV_ITEMS.map((link) => {
                const isActive = currentPage === link.id;
                return (
                  <div key={link.id}>
                    <a
                      href={PAGE_PATHS[link.id]}
                      onClick={(e) => handleNavClick(e, link.id, true)}
                      className={`flex min-h-[42px] items-center justify-between rounded-xl px-3.5 py-2 font-tamil text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-50 text-[#1B5CE6] dark:bg-[#10285A] dark:text-[#F4B41A]'
                          : 'text-[#0B1E47] hover:bg-slate-50/60 dark:text-slate-200 dark:hover:bg-[#10285A]/60'
                      }`}
                    >
                      <span>{lang === 'ta' ? link.ta : link.en}</span>
                      {isActive && (
                        <span className="text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
                          {t('Current', 'தற்போது')}
                        </span>
                      )}
                    </a>
                  </div>
                );
              })}

              <a
                href="/admin"
                onClick={(e) => handleNavClick(e, 'admin', true)}
                className={`mt-1 flex min-h-[42px] items-center justify-between rounded-xl px-3.5 py-2 font-tamil text-sm font-medium transition-colors ${
                  currentPage === 'admin'
                    ? 'bg-slate-50 text-[#1B5CE6] dark:bg-[#10285A] dark:text-[#F4B41A]'
                    : 'text-[#0B1E47] hover:bg-slate-50/60 dark:text-slate-200 dark:hover:bg-[#10285A]/60'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                  <span>{t('Admin Login', 'நிர்வாகி உள்நுழைவு')}</span>
                </span>
                {currentPage === 'admin' && (
                  <span className="text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
                    {t('Current', 'தற்போது')}
                  </span>
                )}
              </a>

              <div className="grid grid-cols-2 gap-2 pt-2.5">
                <a
                  href="/offering"
                  onClick={(e) => handleNavClick(e, 'offering', true)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1B5CE6]/30 bg-white px-4 py-2 font-tamil text-sm font-bold text-[#1B5CE6] transition-colors hover:bg-[#1B5CE6] hover:text-white dark:border-[#F4B41A]/40 dark:bg-[#10285A] dark:text-[#F4B41A]"
                >
                  <span>{t('Offering', 'காணிக்கை')}</span>
                </a>
                <a
                  href="/prayer-request"
                  onClick={(e) => handleNavClick(e, 'prayer-request', true)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#F4B41A] px-4 py-2 font-tamil text-sm font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
                >
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Prayer Request', 'ஜெப விண்ணப்பம்')}</span>
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
