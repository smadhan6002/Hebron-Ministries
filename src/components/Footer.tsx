import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation, type PageId } from '../context/NavigationContext';
import {
  CHURCH_INFO,
  CHURCH_LOGO,
  MINISTRIES,
  SOCIAL_CHANNELS,
  SUNDAY_SERVICES,
} from '../data/churchData';
import { PAGE_PATHS } from '../lib/seo';
import { SocialChannelIcon } from './SocialChannelIcon';

const FOOTER_NAV: Array<{ page: PageId; en: string; ta: string }> = [
  { page: 'home', en: 'Home', ta: 'முகப்பு' },
  { page: 'about', en: 'About Us', ta: 'எங்களைப் பற்றி' },
  { page: 'services', en: 'Sunday Services', ta: 'ஞாயிறு ஆராதனைகள்' },
  { page: 'branches', en: 'Branch Churches', ta: 'கிளை திருச்சபைகள்' },
  { page: 'sermons', en: 'Sermons', ta: 'தேவ செய்திகள்' },
  { page: 'songs', en: 'Hebron Songs', ta: 'எபிரோன் பாடல்கள்' },
  { page: 'publications', en: 'Books & Magazine', ta: 'நூல்கள் & இதழ்' },
  { page: 'offering', en: 'Tithe & Offering', ta: 'காணிக்கை & தசமபாகம்' },
  { page: 'membership', en: 'Membership Register', ta: 'உறுப்பினர் பதிவு' },
  { page: 'contact', en: 'Contact', ta: 'தொடர்பு' },
];

export function Footer() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { siteSettings } = useChurchContent();
  const [logoFailed, setLogoFailed] = useState(false);
  const currentYear = new Date().getFullYear();
  const churchPhoneDisplay = siteSettings.phoneDisplay || CHURCH_INFO.address.phoneDisplay;
  const churchPhoneHref = siteSettings.phoneDisplay
    ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
    : CHURCH_INFO.address.phoneHref;

  const handlePageLink = (e: MouseEvent<HTMLAnchorElement>, page: PageId) => {
    e.preventDefault();
    navigateTo(page);
  };

  return (
    <footer className="border-t-2 border-[#E5B52E]/50 bg-[#10234F] text-slate-100 dark:border-[#E5B52E]/40 dark:bg-[#091533]">
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10 lg:py-12 xl:px-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Motto Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 shrink-0 items-center justify-center">
                {!logoFailed ? (
                  <img
                    src={siteSettings.churchLogoImage || CHURCH_LOGO.src}
                    alt={CHURCH_LOGO.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="h-full w-auto object-contain"
                  />
                ) : (
                  <span className="font-display text-sm font-bold text-[#E5B52E]">HC</span>
                )}
              </span>
              <div>
                <p className="church-wordmark text-[28px] font-bold leading-none tracking-[0.03em] sm:text-[30px]">
                  {siteSettings.churchName || CHURCH_INFO.shortName}
                </p>
                <p className="font-tamil text-xs font-medium text-[#E5B52E]">
                  {t('Hebron Castle Church · Nungambakkam · Chennai', 'எபிரோன் கோட்டை திருச்சபை · நுங்கம்பாக்கம் · சென்னை')}
                </p>
              </div>
            </div>

            <blockquote className="mt-4 font-tamil font-display text-sm leading-relaxed font-medium text-slate-100">
              “{siteSettings.mottoVerse || (lang === 'ta' ? CHURCH_INFO.mottoTa : CHURCH_INFO.motto)}”
              <footer className="mt-1 font-tamil text-xs font-semibold tracking-wider text-[#E5B52E] uppercase not-italic">
                {siteSettings.mottoReference ||
                  (lang === 'ta' ? CHURCH_INFO.mottoReferenceTa : CHURCH_INFO.mottoReference)}
              </footer>
            </blockquote>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href="/prayer-request"
                onClick={(e) => handlePageLink(e, 'prayer-request')}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#E5B52E] px-5 py-2 font-tamil text-xs font-bold text-[#10234F] shadow-sm transition-all duration-200 ease-editorial hover:bg-[#D4A017] active:scale-[0.98]"
              >
                {t('Submit Prayer Request', 'ஜெப விண்ணப்பம் சமர்ப்பிக்கவும்')}
              </a>
              <a
                href="/offering"
                onClick={(e) => handlePageLink(e, 'offering')}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-white/15 bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#172B4D] active:scale-[0.98]"
              >
                {t('Tithe & Offering', 'காணிக்கை')}
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#E5B52E] uppercase">
              {t('Navigation', 'வழிசெலுத்தல்')}
            </h3>
            <ul className="mt-3.5 space-y-2 font-tamil text-xs">
              {FOOTER_NAV.map((item) => (
                <li key={item.page}>
                  <a
                    href={PAGE_PATHS[item.page]}
                    onClick={(e) => handlePageLink(e, item.page)}
                    className="text-slate-200 transition-colors duration-200 hover:text-[#E5B52E]"
                  >
                    {lang === 'ta' ? item.ta : item.en}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Ministries Links Column */}
          <div className="lg:col-span-3">
            <h3 className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#E5B52E] uppercase">
              {t('Ministries', 'ஊழியங்கள்')}
            </h3>
            <ul className="mt-3.5 space-y-2 font-tamil text-xs">
              {MINISTRIES.slice(0, 8).map((ministry) => (
                <li key={ministry.id}>
                  <a
                    href="/ministries"
                    onClick={(e) => handlePageLink(e, 'ministries')}
                    className="text-slate-200 transition-colors duration-200 hover:text-[#E5B52E]"
                  >
                    {lang === 'ta' ? ministry.nameTa : ministry.name}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/ministries"
                  onClick={(e) => handlePageLink(e, 'ministries')}
                  className="font-semibold text-[#E5B52E] transition-colors duration-200 hover:text-[#F4C438]"
                >
                  {t('View all ministries →', 'அனைத்து ஊழியங்களையும் காண்க →')}
                </a>
              </li>
            </ul>
          </div>

          {/* Church Address & Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#E5B52E] uppercase">
              {t('Address & Contact', 'முகவரி & தொடர்பு')}
            </h3>

            <div className="mt-3.5 space-y-4 font-tamil text-xs leading-relaxed text-slate-200">
              <div>
                <p className="font-semibold text-white">
                  {lang === 'ta' ? CHURCH_INFO.address.nameTa : CHURCH_INFO.address.name}
                </p>
                <address className="mt-1.5 flex items-start gap-2 not-italic">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <span className="space-y-0.5">
                    {siteSettings.address ? (
                      <span className="block">{siteSettings.address}</span>
                    ) : (
                      (lang === 'ta' ? CHURCH_INFO.address.linesTa : CHURCH_INFO.address.lines).map(
                        (line, idx) => (
                          <span key={idx} className="block">
                            {line}
                          </span>
                        )
                      )
                    )}
                  </span>
                </address>
                <p className="mt-2.5 flex items-center gap-2">
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-[#E5B52E]"
                    aria-hidden="true"
                  />
                  <a
                    href={churchPhoneHref}
                    className="font-semibold tabular-nums text-white transition-colors hover:text-[#E5B52E]"
                  >
                    {churchPhoneDisplay}
                  </a>
                </p>
                <p className="mt-2">
                  <a
                    href={CHURCH_INFO.address.mapsQueryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#E5B52E] transition-colors hover:text-[#F4C438]"
                  >
                    <span>{t('Open in Google Maps', 'கூகுள் வரைபடத்தில் திறக்க')}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </p>
              </div>

              <div className="border-t border-white/10 pt-3.5">
                <p className="flex items-center gap-1.5 font-semibold text-[#E5B52E]">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('Sunday Worship Services', 'ஞாயிறு ஆராதனை நேரங்கள்')}</span>
                </p>
                <ul className="mt-2 space-y-1.5">
                  {SUNDAY_SERVICES.map((service) => (
                    <li
                      key={service.id}
                      className="flex items-center justify-between gap-2 text-slate-200"
                    >
                      <span className="font-medium text-white">
                        {lang === 'ta' ? service.languagesTa : service.languages}
                      </span>
                      <span className="tabular-nums text-slate-300">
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
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Official Channels Strip with Official Icons + Copyright + DOMINOVA */}
        <div className="mt-10 border-t border-white/10 pt-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2.5 text-xs">
              {SOCIAL_CHANNELS.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={lang === 'ta' ? channel.nameTa : channel.name}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-tamil text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5B52E]/60 hover:bg-white/10 hover:text-[#E5B52E]"
                >
                  <SocialChannelIcon platform={channel.platform} size="sm" />
                  <span>{lang === 'ta' ? channel.nameTa : channel.name}</span>
                  <ArrowUpRight className="h-3 w-3 text-[#E5B52E]" aria-hidden="true" />
                </a>
              ))}
            </div>
            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <p className="font-tamil text-xs text-slate-300">
                © {currentYear}{' '}
                {t(
                  'Hebron Castle Church, Chennai. All rights reserved.',
                  'Hebron Castle Church, சென்னை. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'
                )}
              </p>
              <p className="font-tamil text-xs text-slate-300">
                This website is created by{' '}
                <a
                  href="https://www.instagram.com/dominova.tech?lqvp=MTNqNG83Z2RxMmkzbg=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold tracking-wide text-[#E5B52E] underline decoration-[#E5B52E]/50 underline-offset-4 transition-colors hover:text-[#F4C438]"
                >
                  DOMINOVA
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
