import { useState } from 'react';
import { ArrowRight, UserRound } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { PASTOR_INFO } from '../data/churchData';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

export function BishopSection() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { siteSettings } = useChurchContent();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const bishopName =
    siteSettings.pastorName ||
    (lang === 'ta' ? PASTOR_INFO.nameTa : PASTOR_INFO.name);
  const bishopDesignation =
    siteSettings.pastorDesignation ||
    (lang === 'ta'
      ? `B.Sc., B.Arch., D.D., M.Min. · ${PASTOR_INFO.designationTa}, ${PASTOR_INFO.organizationTa}`
      : `B.Sc., B.Arch., D.D., M.Min. · ${PASTOR_INFO.designation}, ${PASTOR_INFO.organization}`);
  const bishopBio =
    siteSettings.pastorBio ||
    (lang === 'ta'
      ? 'ரெவ். டாக்டர் கே. பி. எடிசன் அவர்கள் எபிரோன் ஊழியங்களின் நிறுவனர் மற்றும் தலைவராக உள்ளார். பிரதான எபிரோன் கோட்டை திருச்சபையின் தலைமைப் போதகராகப் பணியாற்றுவதோடு, தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் முழுவதும் உள்ள 48 எபிரோன் திருச்சபைகளையும் வழிநடத்துகிறார். ஆவிக்குரிய ஞானத்திலும் உலகளாவிய பணிகளிலும் கர்த்தர் இவரை ஆசீர்வதித்துள்ளார்.'
      : 'Rev. Dr. K. B. Edison is the Founder and President of Hebron Ministries. He serves as the Senior Pastor of the main Hebron Castle Church and oversees 48 Hebron Churches spread across Andhra Pradesh and Tamil Nadu. The Lord has blessed the Pastor both in spiritual wisdom and worldly accomplishments.');

  return (
    <section
      id="bishop"
      className="border-t border-slate-200/80 bg-[#FAF8F9]/80 py-10 transition-colors duration-200 sm:py-14 dark:border-[#D4AF65]/20 dark:bg-[#160D24]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_14px_40px_-20px_rgba(16,9,26,0.12)] sm:p-10 dark:border-[#D4AF65]/25 dark:bg-[#1B102C]">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="flex justify-center lg:col-span-4">
                <RevealMedia className="w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-[#D4AF65]/65 bg-white shadow-md sm:max-w-[290px] dark:border-[#D4AF65]/45 dark:bg-[#10091A]">
                  {!portraitFailed ? (
                    <img
                      src={siteSettings.pastorPortraitImage || PASTOR_INFO.portraitSrc}
                      alt={PASTOR_INFO.portraitAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                      className="block h-auto w-full object-contain"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-[#FAF8F9] p-6 text-center dark:bg-[#10091A]">
                      <UserRound
                        className="h-12 w-12 text-[#8B1E3F] dark:text-[#D4AF65]"
                        aria-hidden="true"
                      />
                      <p className="mt-3 font-tamil font-display text-base font-bold text-[#0B1E47] dark:text-white">
                        {bishopName}
                      </p>
                    </div>
                  )}
                </RevealMedia>
              </div>

              <div className="lg:col-span-8">
                <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
                  {t('Our Founder & Senior Pastor', 'நமது நிறுவனர் & தலைமைப் போதகர்')}
                </p>
                <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
                  {bishopName}
                </h2>
                <p className="mt-1.5 font-tamil text-sm font-semibold text-slate-600 dark:text-[#D4AF65]/90">
                  {bishopDesignation}
                </p>
                <GoldRule className="mt-4" />

                <p className="mt-5 font-tamil text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  {bishopBio}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/90 bg-[#FAF8F9] p-4 dark:border-[#D4AF65]/20 dark:bg-[#10091A]">
                    <p className="font-tamil text-[11px] font-bold tracking-wider text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
                      {t('Ecclesiastical Leadership', 'சபை தலைமைத்துவம்')}
                    </p>
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        'Senior Pastor of Hebron Castle Church & Treasurer of Synod of Pentecostal Church (TN).',
                        'எபிரோன் கோட்டை திருச்சபையின் தலைமைப் போதகர் & தமிழ்நாடு பெந்தெகொஸ்தே சபைகளின் மாமன்றப் பொருளாளர்.'
                      )}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/90 bg-[#FAF8F9] p-4 dark:border-[#D4AF65]/20 dark:bg-[#10091A]">
                    <p className="font-tamil text-[11px] font-bold tracking-wider text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
                      {t('Church Planting Vision', 'சபை நிறுவும் தரிசனம்')}
                    </p>
                    <p className="mt-1 font-tamil text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {t(
                        'Overseeing 48 branch churches across Tamil Nadu & Andhra Pradesh since January 15, 1995.',
                        'ஜனவரி 15, 1995 முதல் தமிழ்நாடு மற்றும் ஆந்திரப் பிரதேசம் முழுவதும் 48 கிளை சபைகளை வழிநடத்துகிறார்.'
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#8B1E3F] px-6 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#9B1C31] dark:bg-[#D4AF65] dark:text-[#10091A] dark:hover:bg-[#c39d52]"
                  >
                    <span>{t('Read Full Biography', 'முழு வாழ்க்கை வரலாறு')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
