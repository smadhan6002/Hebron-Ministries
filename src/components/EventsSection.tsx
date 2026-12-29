import { Calendar, Clock, MapPin } from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function EventsSection() {
  const { t } = useLanguage();
  const { events } = useChurchContent();

  // Do not display expired event posters/entries as upcoming events.
  const todayIso = getTodayIsoDate();
  const upcomingEvents = events.filter((ev) => {
    const cleanDate = ev.date?.trim();
    if (!cleanDate) return true;
    return cleanDate >= todayIso;
  });

  if (upcomingEvents.length === 0) {
    return null;
  }

  return (
    <section
      id="events"
      className="border-t border-slate-200/80 bg-[#F5F7FA]/70 py-10 transition-colors duration-200 sm:py-12 dark:border-[#E5B52E]/20 dark:bg-[#172B4D]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
              {t('Upcoming Gatherings & Announcements', 'வரவிருக்கும் சிறப்புக் கூட்டங்கள்')}
            </p>
            <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] sm:text-4xl dark:text-white">
              {t('Church Events', 'திருச்சபை நிகழ்வுகள்')}
            </h2>
            <GoldRule className="mt-4" />
          </div>
        </Reveal>

        <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#1D4E89] hover:shadow-md dark:border-[#E5B52E]/25 dark:bg-[#172B4D]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1D4E89] dark:text-[#E5B52E]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F7FA] px-3 py-1 dark:bg-[#10234F]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ev.date}</span>
                  </span>
                  {ev.time && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F7FA] px-3 py-1 dark:bg-[#10234F]">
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
                <p className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 font-tamil text-xs font-medium text-slate-500 dark:border-[#E5B52E]/15 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1D4E89] dark:text-[#E5B52E]" aria-hidden="true" />
                  <span>{ev.location}</span>
                </p>
              )}
            </article>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
