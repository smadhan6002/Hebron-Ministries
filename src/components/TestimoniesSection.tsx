import { Quote } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

const DEFAULT_TESTIMONY_SLOTS = [
  {
    id: 'slot-1',
    authorName: 'Congregation Testimony 01',
    location: 'Chennai Sanctuary',
    quote:
      '“Declare His marvellous works among all the peoples.” — Published praise reports from our church family will appear here.',
  },
  {
    id: 'slot-2',
    authorName: 'Congregation Testimony 02',
    location: 'Hebron Ministries',
    quote:
      '“The Lord is my strength and my shield; my heart trusted in Him, and I am helped.” — Updated through Admin.',
  },
  {
    id: 'slot-3',
    authorName: 'Congregation Testimony 03',
    location: 'Fellowship Praise',
    quote:
      '“I will give thanks to the Lord with my whole heart; I will recount all of Your wonderful deeds.”',
  },
];

interface TestimoniesSectionProps {
  isMainPage?: boolean;
}

export function TestimoniesSection({ isMainPage = false }: TestimoniesSectionProps) {
  const { t } = useLanguage();
  const { testimonies, siteSettings } = useChurchContent();

  const cards = [0, 1, 2].map(
    (idx) => testimonies[idx] ?? DEFAULT_TESTIMONY_SLOTS[idx]
  );

  return (
    <section
      id="testimonies"
      className="border-t border-[#8B1E3F]/15 bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:border-[#D4AF65]/20 dark:bg-[#10091A]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="text-center">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
              {t('Faith & Praise Reports', 'விசுவாசம் & துதி அறிக்கைகள்')}
            </p>
            {isMainPage ? (
              <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10091A] [text-wrap:balance] sm:text-4xl dark:text-white">
                {siteSettings.testimoniesHeading || t('Testimonies', 'சாட்சிகள்')}
              </h1>
            ) : (
              <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10091A] [text-wrap:balance] sm:text-4xl dark:text-white">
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
              className="flex h-full flex-col justify-between rounded-3xl border border-[#8B1E3F]/15 bg-[#FCF8F9] p-6 shadow-sm transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#8B1E3F] hover:shadow-md sm:p-7 dark:border-[#D4AF65]/25 dark:bg-[#1B102C]"
            >
              <div>
                <Quote
                  className="h-7 w-7 text-[#8B1E3F] dark:text-[#D4AF65]"
                  aria-hidden="true"
                />
                <blockquote className="mt-4 font-tamil text-sm leading-relaxed font-medium text-[#10091A] sm:text-base dark:text-slate-100">
                  {item.quote}
                </blockquote>
              </div>

              <div className="mt-6 border-t border-[#8B1E3F]/10 pt-4 dark:border-[#D4AF65]/15">
                <p className="font-tamil text-sm font-bold text-[#10091A] dark:text-white">
                  {item.authorName}
                </p>
                <p className="font-tamil text-xs text-slate-500 dark:text-slate-300">
                  {item.location}
                </p>
              </div>
            </article>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
