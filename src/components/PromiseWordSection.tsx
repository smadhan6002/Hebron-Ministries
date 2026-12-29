import { BookOpen } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

const DEFAULT_PROMISE_IMAGE = '/assets/promise-word-default.jpg';

export function PromiseWordSection() {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { customPromises, promises } = useChurchContent();

  const activePromiseImage =
    customPromises.find((item) => Boolean(item.imageSrc))?.imageSrc ??
    DEFAULT_PROMISE_IMAGE;
  const featuredPromise = promises[0];

  return (
    <section
      id="promise-word"
      className="border-t border-slate-200/80 bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-12 dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Monthly Scripture & Promise Word', 'மாதாந்திர வேத வாக்குத்தத்தம்')}
            </p>
            <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
              {t('Daily Manna', 'தினசரி மன்னா')}
            </h2>
            <GoldRule className="mt-4" />
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Full Uncropped Promise Image */}
            <div className="flex items-center justify-center overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-3 shadow-sm lg:col-span-5 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <RevealMedia className="w-full">
                <img
                  src={activePromiseImage}
                  alt={t('Daily Manna Promise Word', 'தினசரி மன்னா வாக்குத்தத்தம்')}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="block h-auto max-h-[380px] w-full rounded-2xl object-contain"
                />
              </RevealMedia>
            </div>

            {/* Companion Scripture Meditation Card */}
            <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 p-6 shadow-sm sm:p-8 lg:col-span-7 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1D4E89]/10 px-3.5 py-1 font-tamil text-xs font-bold text-[#1D4E89] dark:bg-[#E5B52E]/15 dark:text-[#E5B52E]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {featuredPromise
                      ? lang === 'ta'
                        ? featuredPromise.referenceTa
                        : featuredPromise.reference
                      : t('Isaiah 65:18', 'ஏசாயா 65:18')}
                  </span>
                </div>

                <h3 className="mt-4 font-tamil font-display text-2xl font-bold text-[#0B1E47] dark:text-white">
                  {featuredPromise
                    ? lang === 'ta'
                      ? featuredPromise.focusTa
                      : featuredPromise.focus
                    : t('Promise of Peace & Joy', 'சமாதானமும் மகிழ்ச்சியும் தரும் வாக்குத்தத்தம்')}
                </h3>

                <blockquote className="mt-4 rounded-2xl border border-[#E5B52E]/40 bg-white p-5 font-tamil text-base leading-relaxed font-medium text-[#0B1E47] shadow-xs dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-slate-100">
                  “
                  {featuredPromise
                    ? lang === 'ta'
                      ? featuredPromise.verseTa
                      : featuredPromise.verse
                    : t(
                        'But be glad and rejoice forever in what I create; for behold, I create Jerusalem as a rejoicing, and her people a joy.',
                        'நான் சிருஷ்டிக்கிறதினாலே நீங்கள் என்றென்றைக்கும் மகிழ்ந்து களிகூருங்கள்; இதோ, எருசலேமைக் களிகூருதலாகவும், அதின் ஜனத்தை மகிழ்ச்சியாகவும் சிருஷ்டிக்கிறேன்.'
                      )}
                  ”
                </blockquote>

                <p className="mt-4 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {featuredPromise
                    ? lang === 'ta'
                      ? featuredPromise.reflectionTa
                      : featuredPromise.reflection
                    : t(
                        'Join us on the 1st of every month for Promise Word Service (Morning 6:00 AM – 7:30 AM & Evening 6:00 PM – 8:00 PM).',
                        'ஒவ்வொரு மாதத்தின் முதல் நாளிலும் காலை (6:00 AM – 7:30 AM) மற்றும் மாலை (6:00 PM – 8:00 PM) வாக்குத்தத்த ஆராதனையில் இணையுங்கள்.'
                      )}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-[#E5B52E]/20">
                <p className="font-tamil text-xs font-semibold text-[#1D4E89] dark:text-[#E5B52E]">
                  {t(
                    '1st of every month · Morning 6:00–7:30 AM · Evening 6:00–8:00 PM',
                    'மாதம் 1-ம் தேதி · காலை 6:00–7:30 · மாலை 6:00–8:00'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('ministries')}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#1D4E89]/30 bg-white px-4 py-2 font-tamil text-xs font-bold text-[#1D4E89] transition-colors hover:bg-[#1D4E89] hover:text-white dark:border-[#E5B52E]/40 dark:bg-[#10234F] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
                >
                  {t('Explore Ministries', 'ஊழியங்களைக் காண்க')}
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
