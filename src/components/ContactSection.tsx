import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { CHURCH_INFO, HEBRON_MINISTRIES_INFO } from '../data/churchData';
import { ContactEnquiryForm } from './ContactEnquiryForm';
import { GoldRule, Reveal } from './Reveal';

type MapFocus = 'church' | 'ministries';
type MapDisplayMode = 'map' | 'photo';

export function ContactSection() {
  const { lang, t } = useLanguage();
  const { siteSettings } = useChurchContent();
  const churchPhoneDisplay = siteSettings.phoneDisplay || CHURCH_INFO.address.phoneDisplay;
  const churchPhoneHref = siteSettings.phoneDisplay
    ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
    : CHURCH_INFO.address.phoneHref;
  const churchEmail = siteSettings.email || CHURCH_INFO.address.emailPlaceholder;
  const churchAddressSingle = siteSettings.address || CHURCH_INFO.address.fullSingleLine;
  const [mapFocus, setMapFocus] = useState<MapFocus>('church');
  const [displayMode, setDisplayMode] = useState<MapDisplayMode>('map');
  const [copiedTarget, setCopiedTarget] = useState<MapFocus | null>(null);
  const [locationImgFailed, setLocationImgFailed] = useState<Record<MapFocus, boolean>>({
    church: false,
    ministries: false,
  });

  const handleCopyAddress = async (target: MapFocus) => {
    const text =
      target === 'church'
        ? CHURCH_INFO.address.fullSingleLine
        : `${HEBRON_MINISTRIES_INFO.address.name}, ${HEBRON_MINISTRIES_INFO.address.lines.join(' ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2200);
    } catch {
      setCopiedTarget(null);
    }
  };

  const activeMapDetails =
    mapFocus === 'church'
      ? {
          title: CHURCH_INFO.address.name,
          subtitle: t(
            'Main Sanctuary · Nungambakkam, Chennai – 600034',
            'பிரதான ஆலயம் · நுங்கம்பாக்கம், சென்னை – 600034'
          ),
          address:
            lang === 'ta' && !siteSettings.address
              ? CHURCH_INFO.address.linesTa.join(' ')
              : churchAddressSingle,
          phoneDisplay: churchPhoneDisplay,
          phoneHref: churchPhoneHref,
          mapsUrl: CHURCH_INFO.address.mapsQueryUrl,
          embedUrl:
            'https://maps.google.com/maps?q=No:53,+Near+Loyala+College+Church+Main+Road,+2nd+St,+Pushpa+Nagar,+Nungambakkam,+Chennai,+Tamil+Nadu+600034&t=&z=16&ie=UTF8&iwloc=&output=embed',
        }
      : {
          title:
            lang === 'ta'
              ? HEBRON_MINISTRIES_INFO.address.nameTa
              : HEBRON_MINISTRIES_INFO.address.name,
          subtitle: t(
            'Separate Ministry Office · Nungambakkam, Chennai – 600034',
            'தனி ஊழிய அலுவலகம் · நுங்கம்பாக்கம், சென்னை – 600034'
          ),
          address:
            siteSettings.ministriesAddress ||
            (lang === 'ta'
              ? HEBRON_MINISTRIES_INFO.address.linesTa.join(' ')
              : HEBRON_MINISTRIES_INFO.address.lines.join(' ')),
          phoneDisplay:
            siteSettings.ministriesPhone || HEBRON_MINISTRIES_INFO.address.phoneDisplay,
          phoneHref: siteSettings.ministriesPhone
            ? `tel:${siteSettings.ministriesPhone.replace(/[^+\d]/g, '')}`
            : HEBRON_MINISTRIES_INFO.address.phoneHref,
          mapsUrl:
            'https://www.google.com/maps/search/?api=1&query=Peter+Mansion+No.+17+Pushpa+Nagar+Main+Road+Nungambakkam+Chennai+600034',
          embedUrl:
            'https://maps.google.com/maps?q=Peter+Mansion,+No.+17,+Pushpa+Nagar+Main+Road,+Nungambakkam,+Chennai+600034&t=&z=16&ie=UTF8&iwloc=&output=embed',
        };

  const churchAddressLines = siteSettings.address
    ? [siteSettings.address]
    : lang === 'ta'
      ? CHURCH_INFO.address.linesTa
      : CHURCH_INFO.address.lines;
  const ministryAddressLines = siteSettings.ministriesAddress
    ? [siteSettings.ministriesAddress]
    : lang === 'ta'
      ? HEBRON_MINISTRIES_INFO.address.linesTa
      : HEBRON_MINISTRIES_INFO.address.lines;

  return (
    <section
      id="contact"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Visit & Reach Out', 'வருகை & தொடர்புக்கு')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
              {siteSettings.contactHeading || t('Contact & Location', 'தொடர்பு மற்றும் முகவரி')}
            </h1>
            <GoldRule className="mt-4" />
            <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {siteSettings.contactIntro ||
                t(
                  'We welcome you to worship with us in Nungambakkam, Chennai, or reach out to our church and ministry offices directly.',
                  'சென்னை நுங்கம்பாக்கத்தில் எங்களோடு இணைந்து ஆராதிக்க அன்புடன் வரவேற்கிறோம்.'
                )}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Column 1: Hebron Castle Church + Hebron Ministries Distinct Cards */}
          <div className="space-y-6 lg:col-span-6">
            {/* Hebron Castle Church Card */}
            <Reveal delay={0.05}>
              <article
                className={`rounded-3xl border bg-[#F5F7FA] p-7 shadow-sm transition-all duration-200 hover:shadow-lg dark:bg-[#172B4D] ${
                  mapFocus === 'church'
                    ? 'border-[#1D4E89] ring-2 ring-[#1D4E89]/25 dark:border-[#E5B52E] dark:ring-[#E5B52E]/30'
                    : 'border-[#1D4E89]/15 dark:border-[#E5B52E]/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Main Sanctuary', 'பிரதான ஆலயம்')}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-[#10234F] dark:text-white">
                      {CHURCH_INFO.address.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyAddress('church')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1D4E89]/20 bg-white px-3 py-1.5 font-tamil text-xs font-medium text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200 dark:hover:text-[#E5B52E]"
                  >
                    {copiedTarget === 'church' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                        <span>{t('Copied', 'நகல்')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('Copy', 'நகலெடு')}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 space-y-4 font-tamil text-sm text-slate-700 dark:text-slate-300">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                      aria-hidden="true"
                    />
                    <address className="not-italic leading-relaxed">
                      {churchAddressLines.map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone
                      className="h-5 w-5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                      aria-hidden="true"
                    />
                    <a
                      href={churchPhoneHref}
                      className="font-semibold tabular-nums text-[#10234F] transition-colors hover:text-[#1D4E89] dark:text-white dark:hover:text-[#E5B52E]"
                    >
                      {churchPhoneDisplay}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail
                      className="h-5 w-5 shrink-0 text-[#1D4E89]/75 dark:text-[#E5B52E]/75"
                      aria-hidden="true"
                    />
                    <span className="rounded-lg border border-dashed border-slate-300/80 bg-white px-3 py-1 font-tamil text-xs text-slate-600 dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-300">
                      {lang === 'ta' && !siteSettings.email
                        ? CHURCH_INFO.address.emailPlaceholderTa
                        : churchEmail}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-[#1D4E89]/10 pt-5 dark:border-[#E5B52E]/20">
                  <a
                    href={churchPhoneHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] dark:bg-[#E5B52E] dark:text-[#10234F]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>{t('Call Sanctuary', 'ஆலயத்தை அழைக்க')}</span>
                  </a>
                  <a
                    href={`https://wa.me/${(siteSettings.whatsappNumber || '919962000469').replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#1EB954] active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t('WhatsApp', 'வாட்ஸ்அப்')}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setMapFocus('church')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1D4E89]/20 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#10234F] transition-colors duration-200 hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200 dark:hover:text-[#E5B52E]"
                  >
                    <span>{t('Focus on Map', 'வரைபடத்தில் காண்க')}</span>
                  </button>
                </div>
              </article>
            {/* Main Sanctuary Card Only */}
            </Reveal>
          </div>

          {/* Column 2: Interactive Location Switcher + Map Area + Social Links */}
          <Reveal delay={0.12} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-7 transition-shadow duration-200 hover:shadow-lg dark:border-[#E5B52E]/20 dark:bg-[#172B4D]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Interactive Location View', 'வரைபடத் தேர்வு')}
                    </p>
                    <h3 className="mt-1 font-tamil font-display text-xl font-bold text-[#10234F] dark:text-white">
                      {activeMapDetails.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Toggle map or photo view"
                      className="inline-flex rounded-full border border-[#1D4E89]/15 bg-white p-1 dark:border-[#E5B52E]/30 dark:bg-[#10234F]"
                    >
                      <button
                        type="button"
                        onClick={() => setDisplayMode('map')}
                        className={`rounded-full px-3 py-1 font-tamil text-xs font-semibold transition-colors ${
                          displayMode === 'map'
                            ? 'bg-[#1D4E89] font-bold text-white dark:bg-[#E5B52E] dark:text-[#10234F]'
                            : 'text-[#10234F] hover:text-[#1D4E89] dark:text-slate-300 dark:hover:text-[#E5B52E]'
                        }`}
                      >
                        {t('Live Map', 'வரைபடம்')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDisplayMode('photo')}
                        className={`rounded-full px-3 py-1 font-tamil text-xs font-semibold transition-colors ${
                          displayMode === 'photo'
                            ? 'bg-[#1D4E89] font-bold text-white dark:bg-[#E5B52E] dark:text-[#10234F]'
                            : 'text-[#10234F] hover:text-[#1D4E89] dark:text-slate-300 dark:hover:text-[#E5B52E]'
                        }`}
                      >
                        {t('Photo', 'புகைப்படம்')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Location Card with Live Google Map Embed or Sanctuary Visual */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#1D4E89]/15 bg-white shadow-sm dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                  {displayMode === 'map' ? (
                    <div className="relative h-64 w-full bg-[#F8FAFC] sm:h-72 dark:bg-[#081636]">
                      <iframe
                        title={`${activeMapDetails.title} Google Map`}
                        src={activeMapDetails.embedUrl}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-full w-full border-0"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#0B1E47]">
                      {!locationImgFailed[mapFocus] ? (
                        <img
                          src={
                            mapFocus === 'church'
                              ? '/assets/aistudio/IMG-20220423-WA0024_69dcc64a.jpg'
                              : '/assets/aistudio/13cb0647-0961-499d-ba1b-391750ccd900_a14cb6a5.jpg'
                          }
                          alt={
                            mapFocus === 'church'
                              ? 'Hebron Castle Church main sanctuary congregation in Nungambakkam, Chennai'
                              : 'Hebron Ministries fellowship hall gathering in Nungambakkam, Chennai'
                          }
                          loading="eager"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setLocationImgFailed((prev) => ({
                              ...prev,
                              [mapFocus]: true,
                            }))
                          }
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#0B1E47] text-[#F4B41A]">
                          <MapPin className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#06112B]/85 via-[#0B1E47]/25 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 p-4 text-white">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4B41A] text-[#0B1E47] shadow-sm">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-tamil font-display text-sm font-bold text-white">
                            {activeMapDetails.title}
                          </p>
                          <p className="truncate font-tamil text-[11px] text-[#FDE68A]">
                            {activeMapDetails.subtitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="p-5 text-center">
                    <p className="mx-auto max-w-md font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeMapDetails.address}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                      <a
                        href={activeMapDetails.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#1D4E89] px-5 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] whitespace-nowrap dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#D4A017]"
                      >
                        <span>{t('Open in Google Maps', 'கூகுள் வரைபடத்தில் திறக்க')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={activeMapDetails.phoneHref}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold tabular-nums text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] whitespace-nowrap dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-100 dark:hover:text-[#F4B41A]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{activeMapDetails.phoneDisplay}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <ContactEnquiryForm />
      </div>
    </section>
  );
}
