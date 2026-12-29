import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SOCIAL_CHANNELS } from '../data/churchData';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';
import { SocialChannelIcon } from './SocialChannelIcon';

export function SocialMediaSection() {
  const { lang, t } = useLanguage();

  return (
    <section
      id="connect"
      className="border-t border-[#1D4E89]/15 bg-[#F5F7FA] py-10 transition-colors duration-200 sm:py-14 dark:border-[#E5B52E]/20 dark:bg-[#10234F]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('Official Digital Channels', 'அதிகாரப்பூர்வ சமூக வலைதளங்கள்')}
              </p>
              <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
                {t(
                  'Connect Across Official Platforms',
                  'அதிகாரப்பூர்வ தளங்களில் இணைந்திடுங்கள்'
                )}
              </h2>
              <GoldRule className="mt-4" />
            </div>
            <p className="max-w-md font-tamil text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'Follow verified sermons, worship releases, and fellowship announcements across our official ministry channels.',
                'அதிகாரப்பூர்வ தேவ செய்திகள், ஆராதனைப் பாடல்கள் மற்றும் சபை அறிவிப்புகளைத் தொடர்ந்து அறிந்திட இணைந்திடுங்கள்.'
              )}
            </p>
          </div>
        </Reveal>

        <StaggerGrid
          stagger={0.045}
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {SOCIAL_CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-[#1D4E89]/15 bg-white p-5 transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:border-[#1D4E89] hover:shadow-lg dark:border-[#E5B52E]/20 dark:bg-[#172B4D] dark:hover:border-[#E5B52E]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 shadow-xs transition-transform duration-200 group-hover:scale-105 dark:bg-[#10234F]">
                  <SocialChannelIcon platform={channel.platform} />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-tamil text-sm font-semibold text-[#0B1E47] dark:text-white">
                    {lang === 'ta' ? channel.nameTa : channel.name}
                  </h3>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {channel.platform} · {channel.handleLabel}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1B5CE6] dark:group-hover:text-[#F4B41A]"
                aria-hidden="true"
              />
            </a>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
