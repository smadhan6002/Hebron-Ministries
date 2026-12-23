import { ArrowRight } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { PASTOR_INFO } from '../data/churchData';
import { GoldRule, Reveal } from './Reveal';

const DEFAULT_PROMISE_IMAGE = '/assets/promise-word-default.jpg';

export function PromiseWordSection() {
  const { t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { customPromises, siteSettings } = useChurchContent();

  const activePromiseImage =
    customPromises.find((item) => Boolean(item.imageSrc))?.imageSrc ??
    DEFAULT_PROMISE_IMAGE;

  return (
    <section
      id="promise-word"
      className="border-t border-slate-200/80 bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-12 dark:border-[#F4B41A]/20 dark:bg-[#0B1E47]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
              {t('Daily Manna', 'தினசரி மன்னா')}
            </h2>
            <GoldRule className="mt-4" />
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-6">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Left (5 cols): Compact Daily Manna Image */}
            <div className="flex items-center justify-center overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-2 shadow-sm lg:col-span-5 dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <img
                src={activePromiseImage}
                alt={t('Daily Manna', 'தினசரி மன்னா')}
                referrerPolicy="no-referrer"
                className="max-h-[360px] w-full rounded-2xl object-contain"
              />
            </div>

            {/* Right (7 cols): Pastor Photo & Executive Overview */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-[#F8FAFC]/80 p-6 shadow-sm sm:p-8 lg:col-span-7 dark:border-[#F4B41A]/25 dark:bg-[#081636]">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="mx-auto w-40 shrink-0 overflow-hidden rounded-2xl border-2 border-[#F4B41A]/60 bg-white shadow-md sm:mx-0 sm:w-44 dark:border-[#F4B41A]/40 dark:bg-[#0B1E47]">
                  <img
                    src={siteSettings.pastorPortraitImage || PASTOR_INFO.portraitSrc}
                    alt={PASTOR_INFO.portraitAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                </div>

                <div className="flex-1">
                  <p className="font-tamil text-xs font-semibold tracking-[0.16em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {t('Founder & President', 'நிறுவனர் மற்றும் தலைவர்')}
                  </p>
                  <h3 className="mt-1 font-tamil font-display text-2xl font-bold text-[#0B1E47] sm:text-3xl dark:text-white">
                    {t('Rev. Dr. K B Edison', 'ரெவ். டாக்டர் கே. பி. எடிசன்')}
                  </h3>
                  <p className="mt-1 font-tamil text-xs font-semibold text-slate-600 dark:text-slate-300">
                    B.Sc., B.Arch., D.D., M.Min. · {t('Hebron Ministries', 'எபிரோன் ஊழியங்கள்')}
                  </p>
                  <p className="mt-4 font-tamil text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                    {t(
                      'Rev. Dr. K B Edison is the Founder and President of Hebron Ministries. He serves as the Senior Pastor of the main Hebron Castle Church and oversees 48 Hebron Churches spread across Andhra Pradesh and Tamil Nadu. The Lord has blessed the Pastor both in spiritual wisdom and worldly accomplishments.',
                      'ரெவ். டாக்டர் கே. பி. எடிசன் அவர்கள் எபிரோன் ஊழியங்களின் நிறுவனர் மற்றும் தலைவராக உள்ளார். பிரதான எபிரோன் கோட்டை திருச்சபையின் தலைமைப் போதகராகப் பணியாற்றுவதோடு, ஆந்திரப் பிரதேசம் மற்றும் தமிழ்நாடு முழுவதும் பரவியுள்ள 48 எபிரோன் திருச்சபைகளையும் வழிநடத்துகிறார். ஆவிக்குரிய ஞானத்திலும் உலகளாவிய சாதனைகளிலும் ஆண்டவர் போதகரை ஆசீர்வதித்துள்ளார்.'
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/80 pt-4 dark:border-[#F4B41A]/15">
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#F4B41A] px-5 py-2 font-tamil text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
                >
                  <span>{t('Read Full Biography', 'முழு வாழ்க்கை வரலாறு')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
