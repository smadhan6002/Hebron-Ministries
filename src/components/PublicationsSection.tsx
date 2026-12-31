import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  Check,
  Copy,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { BOOKS, MAGAZINE_CONFIG, PASTOR_INFO, type BookItem } from '../data/churchData';
import { refreshScrollTriggers } from '../lib/gsapConfig';
import { ADMIN_WHATSAPP_NUMBER, openDirectWhatsApp } from '../lib/whatsappNotification';
import { submitMagazineOrder } from '../services/ordersAndOfferingsService';
import { GoldRule, Reveal, RevealMedia, StaggerGrid } from './Reveal';

export function PublicationsSection() {
  const { lang, t } = useLanguage();
  const { siteSettings, aayuthathariMagazines } = useChurchContent();
  const primaryMagazine = aayuthathariMagazines[0];
  const extraMagazines = aayuthathariMagazines.slice(1);
  const [magImageFailed, setMagImageFailed] = useState(false);
  const [bookImgFailed, setBookImgFailed] = useState<Record<string, boolean>>({});
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [copiedBookLink, setCopiedBookLink] = useState(false);

  // Magazine Order form state (direct Supabase save — NO WhatsApp redirect)
  const [orderName, setOrderName] = useState('');
  const [orderMobile, setOrderMobile] = useState('');
  const [orderCopies, setOrderCopies] = useState('1');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [customWhatsapp, setCustomWhatsapp] = useState(
    () => siteSettings.whatsappNumber || MAGAZINE_CONFIG.whatsappNumber
  );
  useEffect(() => {
    if (siteSettings.whatsappNumber) {
      setCustomWhatsapp(siteSettings.whatsappNumber);
    }
  }, [siteSettings.whatsappNumber]);
  const [enquiryText, setEnquiryText] = useState(MAGAZINE_CONFIG.defaultEnquiryMessage);
  const [showConfig, setShowConfig] = useState(false);
  const [enquiryNotice, setEnquiryNotice] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const sanitizedNumber = customWhatsapp.replace(/[^\d]/g, '');
  const hasValidNumber = sanitizedNumber.length >= 8;

  useEffect(() => {
    refreshScrollTriggers();
  }, [showConfig, enquiryNotice]);

  useEffect(() => {
    setCopiedBookLink(false);
    if (!selectedBook) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBook(null);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedBook]);

  const handleWhatsAppEnquiry = () => {
    const targetNumber = (siteSettings.whatsappNumber || ADMIN_WHATSAPP_NUMBER).replace(/[^\d]/g, '') || ADMIN_WHATSAPP_NUMBER;
    const message = enquiryText.trim() || MAGAZINE_CONFIG.defaultEnquiryMessage;
    if (targetNumber === ADMIN_WHATSAPP_NUMBER) {
      openDirectWhatsApp(message);
      return;
    }
    window.location.assign(`https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`);
  };

  const handleCopyBookLink = async (book: BookItem) => {
    try {
      await navigator.clipboard.writeText(book.amazonUrl);
      setCopiedBookLink(true);
      setTimeout(() => setCopiedBookLink(false), 2200);
    } catch {
      setCopiedBookLink(false);
    }
  };

  return (
    <section
      id="publications"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Books & Christian Literature', 'நூல்கள் & கிறிஸ்தவ இலக்கியம்')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
              {t('Books & Publications', 'நூல்கள் மற்றும் வெளியீடுகள்')}
            </h1>
            <GoldRule className="mt-4" />
            <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Explore published works available through Amazon. Select a book to preview edition details or proceed directly to Amazon India.',
                'அமேசான் வழியாகக் கிடைக்கும் ஆவிக்குரிய நூல்களைப் பாருங்கள். நூல் விவரங்களைக் காண அல்லது வாங்க கீழே தேர்வு செய்யவும்.'
              )}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-8">
          <div className="overflow-hidden rounded-3xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-6 shadow-sm sm:p-8 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl border-2 border-[#E5B52E]/45 bg-[#10234F] shadow-md md:w-80 lg:w-96">
                <img
                  src={siteSettings.hlcImage || '/assets/aistudio/hebron_literature_centre.jpg'}
                  alt="Hebron Literature Centre building exterior"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain object-center"
                />
              </div>
              <div className="flex-1">
                <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                  {t('Church Bookshop & Literature Heritage', 'திருச்சபை புத்தக நிலையம் & இலக்கிய பாரம்பரியம்')}
                </p>
                <h2 className="mt-1.5 font-tamil font-display text-2xl font-bold text-[#10234F] sm:text-3xl dark:text-white">
                  {siteSettings.hlcTitle ||
                    t('Hebron Literature Centre (HLC)', 'எபிரோன் இலக்கிய மையம் (HLC)')}
                </h2>
                <p className="mt-3 font-tamil text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {siteSettings.hlcDescription ||
                    t(
                      "Dedicated on January 26, 1999, and headed by Sis. Phebe Edison, the center's unique architectural torch design stems from a vision Pastor Edison had of angels distributing glowing Bibles into dark areas. HLC distributes at least 5,000 Holy Bibles annually.",
                      'ஜனவரி 26, 1999 அன்று அர்ப்பணிக்கப்பட்டு, சகோதரி பீபே எடிசன் அவர்களால் வழிநடத்தப்படும் இந்த மையத்தின் தனித்துவமான தீப வடிவ கட்டிடக்கலை, இருண்ட பகுதிகளுக்குள் தூதர்கள் ஒளிரும் வேதாகமங்களை விநியோகிப்பதாகப் போதகர் எடிசன் கண்ட தரிசனத்திலிருந்து உருவானது. HLC ஆண்டுதோறும் குறைந்தபட்சம் 5,000 பரிசுத்த வேதாகமங்களை விநியோகிக்கிறது.'
                    )}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <StaggerGrid className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          {BOOKS.map((book) => (
            <article
              key={book.id}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#1D4E89]/15 bg-white shadow-sm transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:border-[#1D4E89] hover:shadow-lg sm:flex-row dark:border-[#E5B52E]/20 dark:bg-[#172B4D] dark:hover:border-[#E5B52E]"
            >
              <button
                type="button"
                onClick={() => setSelectedBook(book)}
                aria-label={`Open preview for ${book.title}`}
                className="flex shrink-0 flex-col items-center justify-center border-b border-[#1D4E89]/10 bg-[#F5F7FA] p-5 text-center transition-colors hover:bg-[#F5F7FA] sm:w-52 sm:border-r sm:border-b-0 dark:border-[#E5B52E]/20 dark:bg-[#0C1B3D] dark:hover:bg-[#10234F]"
              >
                <div className="aspect-[3/4] w-36 overflow-hidden rounded-xl border-2 border-[#E5B52E]/50 bg-[#10234F] shadow-sm dark:border-[#E5B52E]/40">
                  {!bookImgFailed[book.id] ? (
                    <img
                      src={book.image}
                      alt={book.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBookImgFailed((prev) => ({ ...prev, [book.id]: true }))
                      }
                      className="h-full w-full object-contain transition-transform duration-500 ease-editorial group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-between bg-[#10234F] p-4 text-white">
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-[#E5B52E] uppercase">
                        Hebron Literature
                      </span>
                      <BookMarked className="h-7 w-7 text-[#E5B52E]" aria-hidden="true" />
                      <span className="font-display text-xs font-semibold">{book.title}</span>
                    </div>
                  )}
                </div>
                <span className="mt-2.5 font-tamil text-[11px] leading-snug text-slate-500 dark:text-slate-300">
                  {lang === 'ta' ? book.coverPlaceholderNoteTa : book.coverPlaceholderNote}
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Published Book', 'வெளியிடப்பட்ட நூல்')}
                  </p>
                  <h3 className="mt-2 font-tamil font-display text-2xl font-bold text-[#10234F] dark:text-white">
                    {lang === 'ta' ? book.titleTa : book.title}
                  </h3>
                  <p className="mt-3 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      'Published Christian literature by Hebron Ministries. Order directly online via Amazon India.',
                      'எபிரோன் ஊழியங்களின் ஆவிக்குரிய நூல். அமேசான் இந்தியா வழியாக நேரடியாகப் பெற்றுக்கொள்ளலாம்.'
                    )}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-[#E5B52E]/15">
                  <a
                    href={book.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-sm font-bold text-white transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                  >
                    <span>{t('Purchase on Amazon', 'அமேசானில் வாங்க')}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedBook(book)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#1D4E89]/20 bg-white px-4 py-2.5 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
                  >
                    {t('Book Details', 'நூல் விவரம்')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </StaggerGrid>

        {/* Hebron Magazine — Aayuthathari */}
        <Reveal delay={0.08} className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-[#E5B52E]/35 bg-white shadow-[0_14px_40px_-20px_rgba(16,35,79,0.14)] transition-shadow duration-300 hover:shadow-lg dark:border-[#E5B52E]/30 dark:bg-[#172B4D]">
            <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
              <div className="relative flex items-center justify-center border-b border-[#1D4E89]/10 bg-[#F5F7FA] p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 dark:border-[#E5B52E]/20 dark:bg-[#0C1B3D]">
                <RevealMedia parallax className="w-full max-w-[300px] overflow-hidden rounded-2xl border-2 border-[#E5B52E]/60 bg-[#10234F] p-1 shadow-xl sm:max-w-[320px]">
                  {primaryMagazine && !magImageFailed ? (
                    <img
                      src={primaryMagazine.imageUrl}
                      alt={primaryMagazine.title || 'Aayuthathari – Hebron Castle Church Monthly Magazine'}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setMagImageFailed(true)}
                      className="h-auto w-full rounded-xl object-contain transition-transform duration-500 ease-editorial hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-[#10234F] p-6 text-center text-white">
                      <BookMarked className="h-10 w-10 text-[#E5B52E]" aria-hidden="true" />
                      <p className="mt-3 font-display text-lg font-bold">Aayuthathari</p>
                      <p className="mt-1 text-xs text-slate-300">Hebron Magazine</p>
                    </div>
                  )}
                </RevealMedia>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
                <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                  {t('Church Publication', 'திருச்சபை மாத இதழ்')}
                </p>
                <h3 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#10234F] sm:text-3xl dark:text-white">
                  {siteSettings.magazineTitle ||
                    (lang === 'ta' ? MAGAZINE_CONFIG.titleTa : MAGAZINE_CONFIG.title)}
                </h3>
                <p className="mt-3 max-w-2xl font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {siteSettings.magazineDescription ||
                    t(
                      'Customize your purchase or subscription enquiry below and reach out directly via WhatsApp.',
                      'ஆயுததாரி இதழ் சந்தா மற்றும் கொள்முதல் விவரங்களுக்குக் கீழே வாட்ஸ்அப் வழியாகத் தொடர்பு கொள்ளவும்.'
                    )}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleWhatsAppEnquiry}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4E89] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t('Enquire on WhatsApp', 'வாட்ஸ்அப்பில் விசாரிக்க')}</span>
                  </button>
                </div>

                {/* New Magazine Order Form (Direct Supabase Save — NO WhatsApp Redirect) */}
                <div className="mt-8 rounded-2xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-5 sm:p-6 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
                  <h4 className="font-tamil font-display text-lg font-bold text-[#10234F] dark:text-white">
                    {t('Order Aayuthathari Magazine', 'ஆயுததாரி இதழ் ஆர்டர் செய்க')}
                  </h4>
                  <p className="mt-1 font-tamil text-xs text-slate-600 dark:text-slate-300">
                    {t(
                      'Submit your copy request below. Our church office will follow up with you.',
                      'கீழே உங்கள் விவரங்களைப் பதிவு செய்யவும். திருச்சபை அலுவலகம் உங்களைத் தொடர்பு கொள்ளும்.'
                    )}
                  </p>

                  {orderSuccess ? (
                    <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-tamil text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-200">
                      <p className="font-bold">
                        {t(
                          'Your magazine order has been submitted successfully! Thank you.',
                          'உங்கள் இதழ் ஆர்டர் வெற்றிகரமாகப் பதிவு செய்யப்பட்டது! நன்றி.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setOrderSuccess(false)}
                        className="mt-3 inline-flex min-h-[38px] items-center rounded-full border border-emerald-300 bg-white px-4 py-1.5 font-tamil text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                      >
                        {t('Place Another Order', 'மற்றொரு ஆர்டர் செய்க')}
                      </button>
                    </div>
                  ) : (
                    <form
                      noValidate
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (orderSubmitting) return;
                        setOrderError('');
                        if (!orderName.trim()) {
                          setOrderError(t('Please enter your name.', 'உங்கள் பெயரை உள்ளிடவும்.'));
                          return;
                        }
                        if (orderMobile.replace(/\D/g, '').length < 7) {
                          setOrderError(t('Please enter a valid mobile number.', 'சரியான கைபேசி எண்ணை உள்ளிடவும்.'));
                          return;
                        }
                        const copiesNum = Number(orderCopies);
                        if (!Number.isInteger(copiesNum) || copiesNum < 1) {
                          setOrderError(
                            t('Number of copies must be a positive whole number.', 'இதழ் எண்ணிக்கை 1 அல்லது அதற்கு மேல் முழு எண்ணாக இருக்க வேண்டும்.')
                          );
                          return;
                        }
                        setOrderSubmitting(true);
                        try {
                          await submitMagazineOrder({
                            customerName: orderName,
                            mobileNumber: orderMobile,
                            copies: copiesNum,
                          });
                          setOrderName('');
                          setOrderMobile('');
                          setOrderCopies('1');
                          setOrderSuccess(true);
                        } catch (err) {
                          setOrderError(
                            err instanceof Error
                              ? err.message
                              : t('Could not submit order. Please try again.', 'ஆர்டரைச் சமர்ப்பிக்க முடியவில்லை.')
                          );
                        } finally {
                          setOrderSubmitting(false);
                        }
                      }}
                      className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3"
                    >
                      <div>
                        <label htmlFor="mag-order-name" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {t('Customer Name *', 'பெயர் *')}
                        </label>
                        <input
                          id="mag-order-name"
                          type="text"
                          value={orderName}
                          onChange={(e) => setOrderName(e.target.value)}
                          placeholder={t('Your full name', 'உங்கள் முழுப் பெயர்')}
                          className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="mag-order-mobile" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {t('Mobile Number *', 'கைபேசி எண் *')}
                        </label>
                        <input
                          id="mag-order-mobile"
                          type="tel"
                          value={orderMobile}
                          onChange={(e) => setOrderMobile(e.target.value)}
                          placeholder="+91 ..."
                          className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="mag-order-copies" className="block font-tamil text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {t('Number of Copies *', 'எண்ணிக்கை *')}
                        </label>
                        <input
                          id="mag-order-copies"
                          type="number"
                          min={1}
                          step={1}
                          value={orderCopies}
                          onChange={(e) => setOrderCopies(e.target.value)}
                          className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#10234F] focus:border-[#1D4E89] focus:outline-none dark:border-[#E5B52E]/30 dark:bg-[#172B4D] dark:text-white"
                        />
                      </div>

                      {orderError && (
                        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 sm:col-span-3">
                          {orderError}
                        </p>
                      )}

                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          disabled={orderSubmitting}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#E5B52E] px-6 py-2.5 font-tamil text-sm font-bold text-[#10234F] shadow-sm transition-colors hover:bg-[#D4A017] disabled:opacity-60"
                        >
                          {orderSubmitting
                            ? t('Submitting...', 'சமர்ப்பிக்கிறது...')
                            : t('Submit Magazine Order', 'ஆர்டரைச் சமர்ப்பி')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>

          {extraMagazines.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {extraMagazines.map((mag) => (
                <article
                  key={mag.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E5B52E]/30 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:bg-[#172B4D]"
                >
                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-[#F5F7FA] p-2 dark:bg-[#0C1B3D]">
                    <img
                      src={mag.imageUrl}
                      alt={mag.title}
                      loading="lazy"
                      className="h-full w-full rounded-lg object-contain"
                    />
                  </div>
                  <h4 className="mt-3 font-tamil font-display text-base font-bold text-[#10234F] dark:text-white">
                    {mag.title}
                  </h4>
                  {mag.description && (
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {mag.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>

      {/* Book Details Modal */}
      <AnimatePresence>
        {selectedBook && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedBook(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10234F]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#E5B52E]/30 bg-white shadow-2xl dark:bg-[#172B4D]"
            >
              <div className="flex items-center justify-between border-b border-[#1D4E89]/10 bg-[#F5F7FA] px-6 py-4 dark:border-[#E5B52E]/20 dark:bg-[#0C1B3D]">
                <div>
                  <p className="font-tamil text-[11px] font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Hebron Publications', 'எபிரோன் வெளியீடுகள்')}
                  </p>
                  <h3 id="book-modal-title" className="font-tamil font-display text-xl font-bold text-[#10234F] dark:text-white">
                    {lang === 'ta' ? selectedBook.titleTa : selectedBook.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  aria-label="Close book details"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-[#E5B52E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12 sm:p-8">
                <div className="flex justify-center sm:col-span-5">
                  <div className="aspect-[3/4] w-44 overflow-hidden rounded-xl border-2 border-[#E5B52E]/50 bg-[#10234F] shadow-md dark:border-[#E5B52E]/40">
                    <img
                      src={selectedBook.image}
                      alt={selectedBook.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between sm:col-span-7">
                  <div>
                    <p className="font-tamil text-xs font-semibold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {lang === 'ta' ? PASTOR_INFO.organizationTa : PASTOR_INFO.organization}
                    </p>
                    <h4 className="mt-1 font-tamil font-display text-2xl font-bold text-[#10234F] dark:text-white">
                      {lang === 'ta' ? selectedBook.titleTa : selectedBook.title}
                    </h4>
                    <p className="mt-3 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {lang === 'ta'
                        ? selectedBook.coverPlaceholderNoteTa
                        : selectedBook.coverPlaceholderNote}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-[#E5B52E]/15">
                    <a
                      href={selectedBook.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1D4E89] px-4 py-2 font-tamil text-xs font-bold text-white transition-colors hover:bg-[#10234F] dark:bg-[#E5B52E] dark:text-[#10234F]"
                    >
                      <span>{t('Purchase on Amazon', 'அமேசானில் வாங்க')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyBookLink(selectedBook)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 font-tamil text-xs font-semibold text-[#10234F] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89] dark:border-[#E5B52E]/30 dark:bg-[#10234F] dark:text-slate-200"
                    >
                      {copiedBookLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                          <span>{t('Link Copied', 'நகலெடுக்கப்பட்டது')}</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('Share Book', 'பகிர்')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
