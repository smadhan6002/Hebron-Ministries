import { Clock } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { GoldRule, Reveal, RevealMedia } from './Reveal';

const DEFAULT_PROMISE_IMAGE = '/assets/promise-word-default.jpg';

export function PromiseWordSection() {
  const { t } = useLanguage();
  const { customPromises, homeFeaturedContent } = useChurchContent();

  const activePromiseImage =
    customPromises.find((item) => Boolean(item.imageSrc))?.imageSrc ??
    DEFAULT_PROMISE_IMAGE;

  const hasPublishedFeatured =
    Boolean(homeFeaturedContent?.published) &&
    Boolean(
      homeFeaturedContent?.imageUrl ||
        homeFeaturedContent?.title.trim() ||
        homeFeaturedContent?.description.trim() ||
        homeFeaturedContent?.timing.trim()
    );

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
            {/* LEFT SIDE – Existing Daily Manna Image (preserved unchanged) */}
            <div
              className={`flex items-center justify-center overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-3 shadow-sm dark:border-[#E5B52E]/25 dark:bg-[#172B4D] ${
                hasPublishedFeatured ? 'lg:col-span-5' : 'lg:col-span-6 lg:col-start-4'
              }`}
            >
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

            {/* RIGHT SIDE – Dynamic Admin-Controlled Featured Announcement / Ministry Update Card */}
            {hasPublishedFeatured && homeFeaturedContent && (
              <div className="h-full overflow-hidden rounded-3xl border border-slate-200/90 bg-[#F5F7FA]/90 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-[#E5B52E] hover:shadow-md lg:col-span-7 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]">
                <div className="grid h-full grid-cols-1 md:grid-cols-12">
                  {homeFeaturedContent.imageUrl && (
                    <div className="flex items-center justify-center bg-white p-4 md:col-span-5 dark:bg-[#10234F]/70">
                      <img
                        src={homeFeaturedContent.imageUrl}
                        alt={
                          homeFeaturedContent.title.trim() ||
                          t('Featured Ministry Announcement', 'சிறப்பு ஊழிய அறிவிப்பு')
                        }
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="block h-auto max-h-[340px] w-full rounded-2xl object-contain"
                      />
                    </div>
                  )}

                  <div
                    className={`flex flex-col justify-center p-6 sm:p-8 ${
                      homeFeaturedContent.imageUrl ? 'md:col-span-7' : 'md:col-span-12'
                    }`}
                  >
                    {homeFeaturedContent.title.trim() && (
                      <h3 className="font-tamil font-display text-2xl font-bold tracking-tight text-[#0B1E47] sm:text-3xl dark:text-white">
                        {homeFeaturedContent.title.trim()}
                      </h3>
                    )}

                    {homeFeaturedContent.description.trim() && (
                      <p className="mt-3 whitespace-pre-line font-tamil text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-200">
                        {homeFeaturedContent.description.trim()}
                      </p>
                    )}

                    {homeFeaturedContent.timing.trim() && (
                      <div className="mt-5 inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-[#1D4E89]/15 bg-white px-4 py-2 font-tamil text-xs font-bold text-[#1D4E89] shadow-xs sm:text-sm dark:border-[#E5B52E]/25 dark:bg-[#10234F] dark:text-[#E5B52E]">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="break-words">{homeFeaturedContent.timing.trim()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
