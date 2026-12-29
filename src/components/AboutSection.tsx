import { useState } from 'react';
import { ArrowRight, MapPin, Phone, UserRound } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { HEBRON_MINISTRIES_INFO, PASTOR_INFO } from '../data/churchData';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

const LEADERSHIP_ROLES: Array<{ titleEn: string; titleTa: string; bodyEn: string; bodyTa: string }> = [
  {
    titleEn: 'Treasurer (33,000 churches in TN)',
    titleTa: 'பொருளாளர் (தமிழ்நாட்டில் 33,000 திருச்சபைகள்)',
    bodyEn: 'Synod of Pentecostal Church',
    bodyTa: 'பெந்தெகொஸ்தே திருச்சபைகளின் மாமன்றம் (Synod of Pentecostal Church)',
  },
  {
    titleEn: 'Vice President (2,700 churches)',
    titleTa: 'துணைத் தலைவர் (2,700 திருச்சபைகள்)',
    bodyEn: 'Good Shepherd Community Church',
    bodyTa: 'நல்ல மேய்ப்பன் சமூகத் திருச்சபை (Good Shepherd Community Church)',
  },
  {
    titleEn: 'Board Member (3,200 churches)',
    titleTa: 'நிர்வாகக் குழு உறுப்பினர் (3,200 திருச்சபைகள்)',
    bodyEn: 'Hindustan Bible Institute',
    bodyTa: 'இந்துஸ்தான் வேதாகமக் கல்லூரி (Hindustan Bible Institute)',
  },
  {
    titleEn: 'Chairman & State President',
    titleTa: 'தலைவர் & மாநிலத் தலைவர்',
    bodyEn: 'Intermission India · All India Christian Council',
    bodyTa: 'இன்டர்மிஷன் இந்தியா · அகில இந்திய கிறிஸ்தவ கவுன்சில்',
  },
  {
    titleEn: 'Honored Member',
    titleTa: 'கௌரவ உறுப்பினர்',
    bodyEn: 'Church Growth International (Korea) & Leadership International (NY)',
    bodyTa: 'சர்ச் குரோத் இன்டர்நேஷனல் (கொரியா) & லீடர்ஷிப் இன்டர்நேஷனல் (நியூயார்க்)',
  },
  {
    titleEn: 'Board Member',
    titleTa: 'நிர்வாகக் குழு உறுப்பினர்',
    bodyEn: 'OM International',
    bodyTa: 'OM இன்டர்நேஷனல் (OM International)',
  },
];

const OUTREACH_TRACKS: Array<{ en: string; ta: string }> = [
  {
    en: 'Television & Magazine Ministries',
    ta: 'தொலைக்காட்சி & மாத இதழ் ஊழியங்கள்',
  },
  {
    en: 'Music & Youth Ministries',
    ta: 'இசை & வாலிபர் ஊழியங்கள்',
  },
  {
    en: 'North India Mission Ministry',
    ta: 'வட இந்திய மிஷன் ஊழியம்',
  },
  {
    en: 'Prayer Cell Ministry & Crusades',
    ta: 'ஜெபக் குழுக்கள் & நற்செய்தி பெருவிழாக்கள்',
  },
  {
    en: 'Hospital Ministry',
    ta: 'மருத்துவமனை ஊழியம்',
  },
  {
    en: "Single Mother or Widow's Ministry",
    ta: 'தனித்த தாய்மார்கள் & விதவைகள் ஊழியம்',
  },
  {
    en: 'Community Development Projects & Self-Help Initiatives',
    ta: 'சமூக மேம்பாட்டுத் திட்டங்கள் & சுயஉதவி முயற்சிகள்',
  },
];

const STRATEGIC_GOALS: Array<{ titleEn: string; titleTa: string; bodyEn: string; bodyTa: string }> = [
  {
    titleEn: 'Three-Phase Church Planting',
    titleTa: 'மூன்று கட்ட திருச்சபை நிறுவுதல்',
    bodyEn:
      'Targeting 1,000 total churches across India and globally (Phase I: 300, Phase II: 300, Phase III: 400).',
    bodyTa:
      'இந்தியா மற்றும் உலக அளவில் மொத்தம் 1,000 திருச்சபைகளை நிறுவுதல் (கட்டம் I: 300, கட்டம் II: 300, கட்டம் III: 400).',
  },
  {
    titleEn: 'Soul Winning',
    titleTa: 'ஆத்தும ஆதாயம்',
    bodyEn:
      'To bring 25,000 souls through the main line Church and 100,000 souls through the combined branch churches.',
    bodyTa:
      'பிரதான திருச்சபை வழியாக 25,000 ஆத்துமாக்களையும், கிளைத் திருச்சபைகள் வழியாக 1,00,000 ஆத்துமாக்களையும் கிறிஸ்துவுக்குள் வழிநடத்துதல்.',
  },
  {
    titleEn: 'Global Expansion',
    titleTa: 'உலகளாவிய இலக்கிய விரிவாக்கம்',
    bodyEn: 'Establish the Hebron Literature Center across 25 countries.',
    bodyTa: '25 நாடுகளில் எபிரோன் இலக்கிய மையத்தை (HLC) நிறுவுதல்.',
  },
  {
    titleEn: 'Prayer Networks',
    titleTa: 'ஜெப வலையமைப்பு',
    bodyEn: 'Form 200 powerful prayer cells among gentiles.',
    bodyTa: 'ஜாதிகளுக்குள்ளாக 200 வல்லமையுள்ள ஜெபக் குழுக்களை உருவாக்குதல்.',
  },
];

export function AboutSection() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { siteSettings } = useChurchContent();
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [ministryImgFailed, setMinistryImgFailed] = useState(false);

  const ministryLines =
    lang === 'ta'
      ? HEBRON_MINISTRIES_INFO.address.linesTa
      : HEBRON_MINISTRIES_INFO.address.lines;

  return (
    <section
      id="about"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('Leadership & Calling', 'தலைமைத்துவம் & தேவ அழைப்பு')}
              </p>
              <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
                {t('Get to Know Us', 'எங்களைப் பற்றி அறிந்து கொள்ளுங்கள்')}
              </h1>
              <GoldRule className="mt-4" />
            </div>

            <button
              type="button"
              onClick={() => navigateTo('branches')}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border border-[#1D4E89]/30 bg-white px-5 py-2 font-tamil text-xs font-bold text-[#1D4E89] shadow-xs transition-colors hover:bg-[#1D4E89] hover:text-white sm:self-auto dark:border-[#E5B52E]/40 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
            >
              <span>{t('Explore Branch Churches', 'கிளைத் திருச்சபைகளைக் காண்க')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </Reveal>

        {/* Subsection 1: Bishop Rev. Dr. K. B. Edison Profile & Biography */}
        <Reveal delay={0.06} className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-20px_rgba(16,35,79,0.12)] transition-shadow duration-300 hover:shadow-lg dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="flex flex-col items-center justify-center border-b border-slate-200/80 bg-[#F5F7FA]/90 p-6 sm:p-10 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]">
              <RevealMedia className="w-full max-w-[520px] overflow-hidden rounded-2xl border-2 border-[#E5B52E]/70 bg-white shadow-md dark:border-[#E5B52E]/45 dark:bg-[#10234F]">
                {!portraitFailed ? (
                  <img
                    src={siteSettings.familyPhotoImage || '/assets/aistudio/pastor_family.jpg'}
                    alt={t(
                      'Rev. Dr. K. B. Edison and Family',
                      'ரெவ். டாக்டர் கே. பி. எடிசன் மற்றும் குடும்பத்தினர்'
                    )}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="block h-auto w-full object-contain transition-transform duration-500 ease-editorial hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-64 w-full flex-col items-center justify-center bg-[#F5F7FA] p-6 text-center dark:bg-[#10234F]">
                    <UserRound
                      className="h-10 w-10 text-[#1D4E89] dark:text-[#E5B52E]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-tamil font-display text-base font-semibold text-[#0B1E47] dark:text-white">
                      {lang === 'ta' ? PASTOR_INFO.nameTa : PASTOR_INFO.name}
                    </p>
                  </div>
                )}
              </RevealMedia>
            </div>

            <div className="p-6 sm:p-10">
              <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('About the Bishop & Founder', 'பிஷப் மற்றும் நிறுவனர் குறித்து')}
              </p>
              <h2 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                {siteSettings.pastorName ||
                  (lang === 'ta' ? PASTOR_INFO.nameTa : PASTOR_INFO.name)}
              </h2>
              <p className="mt-1.5 font-tamil text-sm font-medium text-slate-600 dark:text-[#E5B52E]/90">
                {siteSettings.pastorDesignation ||
                  (lang === 'ta'
                    ? 'பி.எஸ்சி., பி.ஆர்க்., டி.டி., எம்.மின். · நிறுவனர் & தலைவர், எபிரோன் ஊழியங்கள்'
                    : 'B.Sc., B.Arch., D.D., M.Min. · Founder & President, Hebron Ministries')}
              </p>

              <div className="my-6 h-px w-full bg-slate-200/80 dark:bg-[#E5B52E]/20" aria-hidden="true" />

              <p className="max-w-3xl font-tamil text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {siteSettings.pastorBio ||
                  t(
                    'Rev. Dr. K. B. Edison is the Founder and President of Hebron Ministries. He serves as the Senior Pastor of the main Hebron Castle Church and oversees 48 Hebron Churches spread across Andhra Pradesh and Tamil Nadu. The Lord has blessed the Pastor both in spiritual wisdom and worldly accomplishments.',
                    'ரெவ். டாக்டர் கே. பி. எடிசன் அவர்கள் எபிரோன் ஊழியங்களின் (Hebron Ministries) நிறுவனர் மற்றும் தலைவராக உள்ளார். பிரதான எபிரோன் கோட்டை திருச்சபையின் தலைமைப் போதகராகப் பணியாற்றுவதோடு, ஆந்திரப் பிரதேசம் மற்றும் தமிழ்நாடு முழுவதும் பரவியுள்ள 48 எபிரோன் திருச்சபைகளையும் வழிநடத்துகிறார். ஆவிக்குரிய ஞானத்திலும் உலகளாவிய பணிகளிலும் கர்த்தர் போதகரை மிகுதியாக ஆசீர்வதித்துள்ளார்.'
                  )}
              </p>

              {/* Global & National Leadership Grid */}
              <div className="mt-8 border-t border-slate-200/80 pt-7 dark:border-[#E5B52E]/20">
                <h3 className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                  {t('Global & National Leadership', 'உலகளாவிய & தேசிய தலைமைப் பொறுப்புகள்')}
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {LEADERSHIP_ROLES.map((role) => (
                    <div
                      key={role.titleEn}
                      className="rounded-2xl border border-slate-200/90 bg-[#F5F7FA] p-4 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
                    >
                      <p className="font-tamil text-xs font-bold text-[#1D4E89] dark:text-[#E5B52E]">
                        {lang === 'ta' ? role.titleTa : role.titleEn}
                      </p>
                      <p className="mt-1 font-tamil text-sm font-medium text-[#0B1E47] dark:text-slate-100">
                        {lang === 'ta' ? role.bodyTa : role.bodyEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personal Life, Architecture & Family Cards */}
              <div className="mt-8 grid grid-cols-1 gap-5 border-t border-slate-200/80 pt-7 lg:grid-cols-2 dark:border-[#E5B52E]/20">
                <div className="rounded-2xl border border-slate-200/90 bg-[#F5F7FA] p-5 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                  <h3 className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t('Personal Life & Ministry Beginnings', 'வாழ்க்கை & ஊழிய ஆரம்பம்')}
                  </h3>
                  <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {t(
                      "Rev. Dr. K. B. Edison was born into a God-fearing family. His father was the late CID Inspector Mr. A. K. Pillai, and his mother was the late Mrs. Esther Pillai. After enduring two miscarriages, his parents committed their third unborn child completely to the Lord's ministry. He and his two brothers were brought up with great discipline from a young age.",
                      'ரெவ். டாக்டர் கே. பி. எடிசன் அவர்கள் தேவ பயமுள்ள குடும்பத்தில் பிறந்தார். இவரது தந்தை காலஞ்சென்ற சி.ஐ.டி. இன்ஸ்பெக்டர் திரு. ஏ. கே. பிள்ளை அவர்களும், தாயார் காலஞ்சென்ற திருமதி எஸ்தர் பிள்ளை அவர்களும் ஆவர். இரண்டு கருச்சிதைவுகளுக்குப் பிறகு, பிறக்கவிருந்த மூன்றாவது குழந்தையைப் பெற்றோர் முழுமையாகக் கர்த்தருடைய ஊழியத்திற்கென நேர்ந்துகொடுத்தனர். அவரும் அவரது இரு சகோதரர்களும் சிறுவயது முதலே மிகுந்த ஒழுக்கத்துடன் வளர்க்கப்பட்டனர்.'
                    )}
                  </p>
                  <p className="mt-2.5 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {t(
                      'Guided by his parents, child Edison stood on street corners from an early age distributing tracts and singing for God. In 1975, his parents sent him to OM Ministries. It was during this period, on their compulsion, that he truly experienced the divine power of Jesus Christ and formally committed his life to the Lord.',
                      'பெற்றோரின் வழிகாட்டுதலின்படி, சிறுவன் எடிசன் இளம் வயதிலேயே தெருவோரங்களில் நின்று கைப்பிரதிகளை விநியோகித்து தேவனுக்காகப் பாடல்களைப் பாடினார். 1975-இல் பெற்றோர் அவரை OM ஊழியங்களுக்கு அனுப்பினர். அக்காலகட்டத்தில் இயேசு கிறிஸ்துவின் தெய்வீக வல்லமையை மெய்யாக அனுபவித்து, தனது வாழ்க்கையை முழுமையாக ஆண்டவருக்கு அர்ப்பணித்தார்.'
                    )}
                  </p>
                </div>

                <div className="flex flex-col gap-5">
                  <div className="flex-1 rounded-2xl border border-slate-200/90 bg-[#F5F7FA] p-5 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                    <h3 className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Professional Architectural Career', 'கட்டிடக்கலை தொழில்முறைப் பணி')}
                    </h3>
                    <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        'As an architect, Mr. Edison established "Edi Builders and Architects," serving as the Founder and Chairman of this worldwide establishment. He excelled significantly in planning and constructing several landmark buildings prior to his full-time ministry transition.',
                        'ஒரு கட்டிடக் கலைஞராகத் திரு. எடிசன் "Edi Builders and Architects" என்ற உலகளாவிய நிறுவனத்தை நிறுவி அதன் நிறுவனர் மற்றும் தலைவராகப் பணியாற்றினார். முழுநேர ஊழியத்திற்குள் நுழைவதற்கு முன்பு பல சிறப்புமிக்க கட்டிடங்களைத் திட்டமிட்டு உருவாக்குவதில் சிறந்து விளங்கினார்.'
                      )}
                    </p>
                  </div>

                  <div className="flex-1 rounded-2xl border border-slate-200/90 bg-[#F5F7FA] p-5 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                    <h3 className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                      {t('Family Establishment', 'குடும்ப வாழ்க்கை')}
                    </h3>
                    <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        "In 1990, Mr. K. B. Edison married Ms. Phebe, daughter of a powerful man of God in Guntur, the Late Mr. Stephen Jesudass and Mrs. Esther Stephen. They are blessed with two sons, Richie and Ron, who are actively involved in supporting and advancing their father's ministry.",
                        '1990-ஆம் ஆண்டில், குண்டூரைச் சேர்ந்த வல்லமையுள்ள தேவ மனிதர் காலஞ்சென்ற திரு. ஸ்டீபன் இயேசுதாஸ் மற்றும் திருமதி எஸ்தர் ஸ்டீபன் ஆகியோரின் மகளான செல்வி பீபே அவர்களைத் திரு. கே. பி. எடிசன் திருமணம் செய்துகொண்டார். இவர்களுக்கு ரிச்சி (Richie) மற்றும் ரான் (Ron) என்ற இரு மகன்கள் உள்ளனர்; இருவரும் தந்தையின் ஊழியத்திற்கு உறுதுணையாகச் செயல்பட்டு வருகின்றனர்.'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Three Divine Callings */}
              <div className="mt-8 rounded-2xl border border-[#E5B52E]/45 bg-[#F5F7FA] p-6 shadow-xs dark:border-[#E5B52E]/30 dark:bg-[#10234F]">
                <h3 className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                  {t('The Divine Calling to Ministry', 'ஊழியத்திற்கான தெய்வீக அழைப்பு')}
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]">
                    <p className="font-tamil text-xs font-bold text-[#1D4E89] dark:text-[#E5B52E]">
                      {t('The First Calling (1992)', 'முதல் அழைப்பு (1992)')}
                    </p>
                    <p className="mt-1.5 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        "During a visit to Korea, Pastor Paul Yonggi Cho (David Cho)—pastor of the world's largest church in Seoul—prayed over Mr. Edison and received a vision of him as a shepherd leading his sheep.",
                        'கொரியா சென்றிருந்தபோது, சியோலில் உள்ள உலகின் மிகப்பெரிய திருச்சபையின் போதகர் பால் யாங்கி சோ (டேவிட் சோ) அவர்கள் திரு. எடிசனுக்காக ஜெபித்து, ஆடுகளை மேய்க்கும் ஒரு மேய்ப்பனாக அவரைத் தரிசனத்தில் கண்டார்.'
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]">
                    <p className="font-tamil text-xs font-bold text-[#1D4E89] dark:text-[#E5B52E]">
                      {t('The Second Calling (1994)', 'இரண்டாவது அழைப்பு (1994)')}
                    </p>
                    <p className="mt-1.5 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        'While in America evaluating a highly lucrative architecture offer, Mr. Edison and his wife were praying at night when he heard a distinct voice saying, "YOU ARE FOR INDIA." He instantly rejected the offer and returned home.',
                        '1994-இல் அமெரிக்காவில் அதிக வருமானம் தரக்கூடிய கட்டிடக்கலைப் பணிக்கான வாய்ப்பைப் பரிசீலித்துக் கொண்டிருந்தபோது, இரவில் மனைவியோடு ஜெபிக்கையில் "நீ இந்தியாவுக்காக அழைக்கப்பட்டவன்" (YOU ARE FOR INDIA) என்ற தெளிவான சத்தத்தைக் கேட்டார்; உடனே அந்த வாய்ப்பை மறுத்துத் தாயகம் திரும்பினார்.'
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]">
                    <p className="font-tamil text-xs font-bold text-[#1D4E89] dark:text-[#E5B52E]">
                      {t('The Third Calling (January 1995)', 'மூன்றாவது அழைப்பு (ஜனவரி 1995)')}
                    </p>
                    <p className="mt-1.5 font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        'The Lord appeared directly to Mr. Edison, spoke to him, and placed a spiritual shawl on him. Obeying immediately, he established Hebron Ministries one week later on January 15, 1995.',
                        'ஜனவரி 1995-இல் ஆண்டவர் நேரடியாகத் திரு. எடிசனுக்குத் தரிசனமாகிப் பேசி, ஆவிக்குரிய சால்வையை அவருக்கு அணிவித்தார். உடனடியாகக் கீழ்ப்படிந்து ஒரு வாரத்திற்குப் பிறகு ஜனவரி 15, 1995 அன்று எபிரோன் ஊழியங்களை நிறுவினார்.'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Subsection 2: About Hebron Ministries + Vision + Ministry Office Card */}
        <Reveal delay={0.1} className="mt-8">
          <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_14px_40px_-20px_rgba(16,35,79,0.1)] transition-shadow duration-300 hover:shadow-lg sm:p-10 lg:grid-cols-12 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
            <div className="lg:col-span-7">
              <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('About Hebron Ministries', 'எபிரோன் ஊழியங்கள் குறித்து')}
              </p>
              <h2 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                {siteSettings.ministriesTitle ||
                  (lang === 'ta' ? HEBRON_MINISTRIES_INFO.titleTa : HEBRON_MINISTRIES_INFO.title)}
              </h2>

              <div className="mt-5 space-y-5 font-tamil text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                {siteSettings.ministriesDescription ? (
                  <p>{siteSettings.ministriesDescription}</p>
                ) : (
                  <>
                    <p>
                      {t(
                        'Hebron Ministries focuses heavily on church planting and community fellowship. The main church conducts weekly Sunday worship services and healing prayers, along with Tuesday evening Bible Studies and Healing Ministry services (6:30 PM – 8:30 PM).',
                        'எபிரோன் ஊழியங்கள் திருச்சபை நிறுவுதலிலும் சமூக ஐக்கியத்திலும் அதிக கவனம் செலுத்துகிறது. பிரதான திருச்சபையில் வாராந்திர ஞாயிறு ஆராதனைகள் மற்றும் செவ்வாய்க்கிழமை மாலை (மாலை 6:30 – இரவு 8:30) வேத பாடம் மற்றும் குணமாக்கும் ஊழிய ஆராதனைகள் நடைபெறுகின்றன.'
                      )}
                    </p>

                    <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-5 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                      <p className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                        {t('Specialized Outreach Tracks', 'சிறப்பு ஊழியப் பிரிவுகள்')}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-200">
                        {OUTREACH_TRACKS.map((track, idx) => (
                          <li
                            key={track.en}
                            className={idx === OUTREACH_TRACKS.length - 1 ? 'sm:col-span-2' : ''}
                          >
                            • {lang === 'ta' ? track.ta : track.en}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-5 shadow-xs dark:border-[#E5B52E]/20 dark:bg-[#10234F]">
                      <p className="font-tamil text-xs font-bold tracking-wider text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                        {t('Strategic Vision & Future Goals', 'தொலைநோக்குப் பார்வையும் எதிர்கால இலக்குகளும்')}
                      </p>
                      <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                        {STRATEGIC_GOALS.map((goal) => (
                          <li key={goal.titleEn}>
                            • <strong>{lang === 'ta' ? goal.titleTa : goal.titleEn}:</strong>{' '}
                            {lang === 'ta' ? goal.bodyTa : goal.bodyEn}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Distinct Hebron Ministries Photo + Office Address & Phone */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-[#F5F7FA]/90 shadow-xs lg:col-span-5 dark:border-[#E5B52E]/25 dark:bg-[#10234F]">
              {!ministryImgFailed && (
                <div className="relative overflow-hidden border-b border-slate-200/80 bg-[#10234F] dark:border-[#E5B52E]/20">
                  <RevealMedia className="w-full">
                    <img
                      src="/assets/aistudio/64816db9-1e03-44c9-8244-4fd2365928dc_de3e23b1.jpg"
                      alt={t(
                        'Congregation lifting hands in worship during Hebron Ministries fellowship',
                        'எபிரோன் ஊழிய ஆராதனை ஐக்கியத்தில் விசுவாசிகள் கைகளை உயர்த்தித் துதித்தல்'
                      )}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setMinistryImgFailed(true)}
                      className="block aspect-[16/10] w-full object-cover object-center transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                    />
                  </RevealMedia>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-[0.15em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                    {t(
                      'Hebron Ministries — Separate Office',
                      'எபிரோன் ஊழியங்கள் — தனி அலுவலகம்'
                    )}
                  </p>
                  <h3 className="mt-1.5 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                    {lang === 'ta'
                      ? HEBRON_MINISTRIES_INFO.address.nameTa
                      : HEBRON_MINISTRIES_INFO.address.name}
                  </h3>

                  <div className="mt-5 flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                      aria-hidden="true"
                    />
                    <address className="not-italic font-tamil text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {ministryLines.map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <Phone
                      className="h-5 w-5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]"
                      aria-hidden="true"
                    />
                    <a
                      href={
                        siteSettings.phoneDisplay
                          ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
                          : HEBRON_MINISTRIES_INFO.address.phoneHref
                      }
                      className="text-sm font-semibold tabular-nums text-[#0B1E47] transition-colors hover:text-[#1D4E89] dark:text-white dark:hover:text-[#E5B52E]"
                    >
                      {siteSettings.phoneDisplay || HEBRON_MINISTRIES_INFO.address.phoneDisplay}
                    </a>
                  </div>
                </div>

                <p className="mt-6 border-t border-slate-200/80 pt-4 font-tamil text-xs text-slate-500 dark:border-[#E5B52E]/20 dark:text-slate-300">
                  {t(
                    'Dedicated outreach headquarters, distinct from Hebron Castle Church sanctuary address.',
                    'பிரதான திருச்சபை முகவரியிலிருந்து தனித்த நற்செய்தி ஊழியத் தலைமையகம்.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
