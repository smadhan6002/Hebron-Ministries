import { useState } from 'react';
import { MapPin, Phone, UserRound } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { HEBRON_MINISTRIES_INFO, PASTOR_INFO } from '../data/churchData';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

export function AboutSection() {
  const { lang, t } = useLanguage();
  const { siteSettings } = useChurchContent();
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [ministryImgFailed, setMinistryImgFailed] = useState(false);

  const paragraphs =
    lang === 'ta' ? HEBRON_MINISTRIES_INFO.paragraphsTa : HEBRON_MINISTRIES_INFO.paragraphs;
  const ministryLines =
    lang === 'ta'
      ? HEBRON_MINISTRIES_INFO.address.linesTa
      : HEBRON_MINISTRIES_INFO.address.lines;

  return (
    <section
      id="about"
      className="bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#0B1E47]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Leadership & Calling', 'தலைமைத்துவம் & தேவ அழைப்பு')}
            </p>
            <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
              {t('Get to Know Us', 'எங்களைப் பற்றி அறிந்து கொள்ளுங்கள்')}
            </h1>
            <GoldRule className="mt-4" />
          </div>
        </Reveal>

        {/* Subsection 1: About the Pastor with Family Photo on Top */}
        <Reveal delay={0.06} className="mt-10">
          <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_40px_-20px_rgba(11,30,71,0.12)] transition-shadow duration-300 hover:shadow-lg dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <div className="flex flex-col items-center justify-center border-b border-slate-200/80 bg-[#F8FAFC]/80 p-6 sm:p-10 dark:border-[#F4B41A]/20 dark:bg-[#081636]/70">
              <RevealMedia className="w-full max-w-[520px] overflow-hidden rounded-2xl border-2 border-[#F4B41A]/60 bg-white shadow-md dark:border-[#F4B41A]/40 dark:bg-[#0B1E47]">
                {!portraitFailed ? (
                  <img
                    src={siteSettings.familyPhotoImage || '/assets/aistudio/pastor_family.jpg'}
                    alt={t('Rev. Dr. K. B. Edison and Family', 'ரெவ். டாக்டர் கே. பி. எடிசன் குடும்பம்')}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="h-auto w-full object-cover transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center dark:bg-[#081636]">
                    <UserRound className="h-10 w-10 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                    <p className="mt-3 font-display text-base font-semibold text-[#0B1E47] dark:text-white">
                      {PASTOR_INFO.name}
                    </p>
                  </div>
                )}
              </RevealMedia>
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                {t('About the Pastor', 'தலைமை போதகர் குறித்து')}
              </p>
              <h3 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                {siteSettings.pastorName ||
                  (lang === 'ta' ? PASTOR_INFO.nameTa : 'Rev. Dr. K. B. Edison')}
              </h3>
              <p className="mt-1.5 font-tamil text-sm font-medium text-slate-500 dark:text-slate-300">
                {siteSettings.pastorDesignation ||
                  (lang === 'ta'
                    ? PASTOR_INFO.designationTa
                    : 'B.Sc., B.Arch., D.D., M.Min. · Founder & President, Hebron Ministries')}
              </p>

              <div className="my-6 h-px w-full bg-slate-200/70 dark:bg-[#F4B41A]/20" aria-hidden="true" />

              <p className="max-w-2xl font-tamil text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {siteSettings.pastorBio ||
                  (lang === 'ta'
                    ? PASTOR_INFO.bioTa
                    : 'Rev. Dr. K. B. Edison is the Founder and President of Hebron Ministries. He serves as the Senior Pastor of the main Hebron Castle Church and oversees 48 Hebron Churches spread across Andhra Pradesh and Tamil Nadu. The Lord has blessed the Pastor both in spiritual wisdom and worldly accomplishments.')}
              </p>

              <div className="mt-6 border-t border-slate-200/70 pt-6 dark:border-[#F4B41A]/20">
                <h4 className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t('Global & National Leadership', 'உலகளாவிய & தேசிய தலைமைப் பொறுப்புகள்')}
                </h4>
                <ul className="mt-2.5 space-y-1.5 font-tamil text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
                  <li>• <strong>Treasurer</strong> (33,000 churches in TN): Synod of Pentecostal Church</li>
                  <li>• <strong>Vice President</strong> (2,700 churches): Good Shepherd Community Church</li>
                  <li>• <strong>Board Member</strong> (3,200 churches): Hindustan Bible Institute</li>
                  <li>• <strong>Chairman</strong>: Intermission India · <strong>State President</strong>: All India Christian Council</li>
                  <li>• <strong>Honored Member</strong>: Church Growth International (Korea) & Leadership International (NY)</li>
                  <li>• <strong>Board Member</strong>: OM International</li>
                </ul>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-200/70 pt-6 font-tamil text-sm leading-relaxed text-slate-700 dark:border-[#F4B41A]/20 dark:text-slate-200">
                <div>
                  <h4 className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Personal Life & Ministry Beginnings', 'வாழ்க்கை & ஊழிய ஆரம்பம்')}
                  </h4>
                  <p className="mt-1.5">
                    Rev. Dr. K. B. Edison was born into a God-fearing family. His father was the late CID Inspector Mr. A. K. Pillai, and his mother was the late Mrs. Esther Pillai. After enduring two miscarriages, his parents committed their third unborn child completely to the Lord&apos;s ministry. He and his two brothers were brought up with great discipline from a young age.
                  </p>
                  <p className="mt-2">
                    Guided by his parents, child Edison stood on street corners from an early age distributing tracts and singing for God. In 1975, his parents sent him to OM Ministries. It was during this period, on their compulsion, that he truly experienced the divine power of Jesus Christ and formally committed his life to the Lord.
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Professional Architectural Career', 'கட்டிடக்கலை பணி')}
                  </h4>
                  <p className="mt-1.5">
                    As an architect, Mr. Edison established &ldquo;Edi Builders and Architects,&rdquo; serving as the Founder and Chairman of this worldwide establishment. He excelled significantly in planning and constructing several landmark buildings prior to his full-time ministry transition.
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Family Establishment', 'குடும்ப வாழ்க்கை')}
                  </h4>
                  <p className="mt-1.5">
                    In 1990, Mr. K. B. Edison married Ms. Phebe, daughter of a powerful man of God in Guntur, the Late Mr. Stephen Jesudass and Mrs. Esther Stephen. They are blessed with two sons, Richie and Ron, who are actively involved in supporting and advancing their father&apos;s ministry.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                  <h4 className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('The Divine Calling to Ministry', 'தேவ அழைப்பு')}
                  </h4>
                  <ul className="mt-2 space-y-2 text-sm">
                    <li>
                      <strong>The First Calling (1992):</strong> During a visit to Korea, Pastor Paul Yonggi Cho (David Cho)—pastor of the world&apos;s largest church in Seoul—prayed over Mr. Edison and received a vision of him as a shepherd leading his sheep.
                    </li>
                    <li>
                      <strong>The Second Calling (1994):</strong> While in America evaluating a highly lucrative architecture offer, Mr. Edison and his wife were praying at night when he heard a distinct voice saying, &ldquo;YOU ARE FOR INDIA.&rdquo; He instantly rejected the offer and returned home.
                    </li>
                    <li>
                      <strong>The Third Calling (January 1995):</strong> The Lord appeared directly to Mr. Edison, spoke to him, and placed a spiritual shawl on him. Obeying immediately, he established Hebron Ministries one week later on January 15, 1995.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Subsection: About Hebron Ministries + Separate Address */}
        <Reveal delay={0.1} className="mt-8">
          <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_14px_40px_-20px_rgba(11,30,71,0.1)] transition-shadow duration-300 hover:shadow-lg sm:p-10 lg:grid-cols-12 dark:border-[#F4B41A]/20 dark:bg-[#10285A]">
            <div className="lg:col-span-7">
              <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                {t('About Hebron Ministries', 'எபிரோன் ஊழியங்கள் குறித்து')}
              </p>
              <h3 className="mt-2 font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                {siteSettings.ministriesTitle ||
                  (lang === 'ta' ? HEBRON_MINISTRIES_INFO.titleTa : HEBRON_MINISTRIES_INFO.title)}
              </h3>

              <div className="mt-5 space-y-5 font-tamil text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                {siteSettings.ministriesDescription ? (
                  <p>{siteSettings.ministriesDescription}</p>
                ) : (
                  <>
                    <p>
                      {t(
                        'Hebron Ministries focuses heavily on church planting and community fellowship. The main church conducts five Sunday services. Every Tuesday evening (6:30 PM - 8:30 PM), they host Bible Studies and Healing Ministry services.',
                        'எபிரோன் ஊழியங்கள் திருச்சபை நிறுவுதலிலும் சமூக ஐக்கியத்திலும் அதிக கவனம் செலுத்துகிறது. பிரதான திருச்சபை ஞாயிற்றுக்கிழமைகளில் ஐந்து ஆராதனைகளை நடத்துகிறது. ஒவ்வொரு செவ்வாய் மாலையும் (மாலை 6:30 - இரவு 8:30) வேத பாடம் மற்றும் குணமாக்கும் ஊழிய ஆராதனைகள் நடைபெறுகின்றன.'
                      )}
                    </p>

                    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                      <p className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                        {t('Specialized Outreach Tracks', 'சிறப்பு ஊழியப் பிரிவுகள்')}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-200">
                        <li>• Television &amp; Magazine Ministries</li>
                        <li>• Music &amp; Youth Ministries</li>
                        <li>• North India Mission Ministry</li>
                        <li>• Prayer Cell Ministry &amp; Crusades</li>
                        <li>• Hospital Ministry</li>
                        <li>• Single Mother or Widow&apos;s Ministry</li>
                        <li className="sm:col-span-2">• Community Development Projects &amp; Self-Help Initiatives</li>
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                      <p className="text-xs font-bold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                        {t('Strategic Vision & Future Goals', 'தரிசனமும் இலக்குகளும்')}
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                        <li>• <strong>Three-Phase Church Planting:</strong> Targeting 1,000 total churches across India and globally (Phase I: 300, Phase II: 300, Phase III: 400).</li>
                        <li>• <strong>Soul Winning:</strong> To bring 25,000 souls through the main line Church and 100,000 souls through the combined branch churches.</li>
                        <li>• <strong>Global Expansion:</strong> Establish the Hebron Literature Center across 25 countries.</li>
                        <li>• <strong>Prayer Networks:</strong> Form 200 powerful prayer cells among gentiles.</li>
                      </ul>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Distinct Hebron Ministries Photo + Address & Telephone */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]/80 lg:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
              {!ministryImgFailed && (
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-200/80 bg-[#0B1E47] dark:border-[#F4B41A]/20">
                  <RevealMedia className="h-full w-full">
                    <img
                      src="/assets/aistudio/64816db9-1e03-44c9-8244-4fd2365928dc_de3e23b1.jpg"
                      alt="Congregation lifting hands in worship during Hebron Ministries fellowship"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setMinistryImgFailed(true)}
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-editorial hover:scale-[1.03]"
                    />
                  </RevealMedia>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E47]/65 via-transparent to-transparent"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="font-tamil text-xs font-semibold tracking-[0.15em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {t(
                    'Hebron Ministries — Separate Office',
                    'எபிரோன் ஊழியங்கள் — தனி அலுவலகம்'
                  )}
                </p>
                <h4 className="mt-1.5 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {lang === 'ta'
                    ? HEBRON_MINISTRIES_INFO.address.nameTa
                    : HEBRON_MINISTRIES_INFO.address.name}
                </h4>

                <div className="mt-5 flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#1B5CE6] dark:text-[#F4B41A]"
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
                    className="h-5 w-5 shrink-0 text-[#1B5CE6] dark:text-[#F4B41A]"
                    aria-hidden="true"
                  />
                  <a
                    href={
                      siteSettings.phoneDisplay
                        ? `tel:${siteSettings.phoneDisplay.replace(/[^+\d]/g, '')}`
                        : HEBRON_MINISTRIES_INFO.address.phoneHref
                    }
                    className="text-sm font-semibold tabular-nums text-[#0B1E47] transition-colors hover:text-[#1B5CE6] dark:text-white dark:hover:text-[#F4B41A]"
                  >
                    {siteSettings.phoneDisplay || HEBRON_MINISTRIES_INFO.address.phoneDisplay}
                  </a>
                </div>
              </div>

              <p className="mt-6 border-t border-slate-200/80 pt-4 font-tamil text-xs text-slate-500 dark:border-[#F4B41A]/20 dark:text-slate-300">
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
