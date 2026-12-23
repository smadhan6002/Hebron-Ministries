import { Calendar, Clock, MapPin } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { GoldRule, Reveal } from './Reveal';

export function EventsSection() {
  const { t } = useLanguage();
  const { events } = useChurchContent();

  if (events.length === 0) {
    return null;
  }

  return (
    <section
      id="events"
      className="border-t border-slate-200/80 bg-[#F8FAFC]/70 py-10 transition-colors duration-200 sm:py-12 dark:border-[#F4B41A]/20 dark:bg-[#081636]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {t('Upcoming Gatherings & Announcements', 'வரவிருக்கும் சிறப்புக் கூட்டங்கள்')}
            </p>
            <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] sm:text-4xl dark:text-white">
              {t('Church Events', 'திருச்சபை நிகழ்வுகள்')}
            </h2>
            <GoldRule className="mt-4" />
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-[#F4B41A]/25 dark:bg-[#10285A]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1B5CE6] dark:text-[#F4B41A]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 dark:bg-[#0B1E47]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ev.date}</span>
                  </span>
                  {ev.time && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 dark:bg-[#0B1E47]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ev.time}</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {ev.title}
                </h3>

                {ev.description && (
                  <p className="mt-2 font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {ev.description}
                  </p>
                )}
              </div>

              {ev.location && (
                <p className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 font-tamil text-xs font-medium text-slate-500 dark:border-[#F4B41A]/15 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                  <span>{ev.location}</span>
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
