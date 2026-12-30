import { Quote } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

interface TestimoniesSectionProps {
  isMainPage?: boolean;
}

export function TestimoniesSection({ isMainPage = false }: TestimoniesSectionProps) {
  const { t } = useLanguage();
  const { managedTestimonials, customTestimonies, siteSettings } = useChurchContent();

  // Merge any legacy DB testimonies not already migrated so nothing is ever lost
  const existingIds = new Set(managedTestimonials.map((item) => item.id));
  const legacyExtras = customTestimonies
    .filter((item) => !existingIds.has(item.id))
    .map((item, idx) => ({
      id: item.id,
      authorName: item.authorName,
      location: item.location || '',
      quote: item.quote,
      imageUrl: undefined as string | undefined,
      published: true,
      displayOrder: managedTestimonials.length + idx,
    }));

  const cards = [...managedTestimonials, ...legacyExtras]
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  if (cards.length === 0) return null;

  return (
    <section
      id="testimonies"
      className="border-t border-[#1D4E89]/15 bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Faith & Praise Reports', 'விசுவாசம் & துதி அறிக்கைகள்')}
            </p>
            {isMainPage ? (
              <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
                {siteSettings.testimoniesHeading || t('Testimonies', 'சாட்சிகள்')}
              </h1>
            ) : (
              <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
                {siteSettings.testimoniesHeading || t('Testimonies', 'சாட்சிகள்')}
              </h2>
            )}
            <GoldRule className="mx-auto mt-4" />
          </div>
        </Reveal>

        <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((item) => (
            <article
              key={item.id}
              className="flex h-full flex-col justify-between rounded-3xl border border-[#1D4E89]/15 bg-[#F5F7FA] p-6 shadow-sm transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#1D4E89] hover:shadow-md sm:p-7 dark:border-[#E5B52E]/25 dark:bg-[#172B4D]"
            >
              <div>
                <Quote
                  className="h-7 w-7 text-[#1D4E89] dark:text-[#E5B52E]"
                  aria-hidden="true"
                />
                <blockquote className="mt-4 font-tamil text-sm leading-relaxed font-medium text-[#10234F] sm:text-base dark:text-slate-100">
                  {item.quote}
                </blockquote>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[#1D4E89]/10 pt-4 dark:border-[#E5B52E]/15">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.authorName}
                    loading="lazy"
                    className="h-11 w-11 shrink-0 rounded-full border border-[#E5B52E]/40 object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-tamil text-sm font-bold text-[#10234F] dark:text-white">
                    {item.authorName}
                  </p>
                  {item.location && (
                    <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
                      {item.location}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
