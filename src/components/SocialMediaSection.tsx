import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SOCIAL_CHANNELS, type SocialChannel } from '../data/churchData';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

function ChannelIcon({ platform }: { platform: SocialChannel['platform'] }) {
  switch (platform) {
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <path
            fill="#FF0000"
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
          />
          <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            fill="#FFFFFF"
            d="M15.12 12.9l.44-2.88h-2.76V8.15c0-.79.39-1.56 1.63-1.56h1.26V4.14S14.54 3.94 13.45 3.94c-2.29 0-3.79 1.39-3.79 3.9v2.18H7.12v2.88h2.54v6.97a10.1 10.1 0 0 0 3.14 0V12.9h2.32z"
          />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <rect width="22" height="22" x="1" y="1" rx="6" fill="url(#ig-grad)" />
          <rect
            width="12"
            height="12"
            x="6"
            y="6"
            rx="3.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="2.8" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="15.8" cy="8.2" r="1" fill="#FFFFFF" />
        </svg>
      );
    case 'Spotify':
      return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1DB954" />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeLinecap="round"
            strokeWidth="1.9"
            d="M7 9.6c3.2-.9 7-.7 10 .8M7.8 12.6c2.6-.7 5.6-.5 8.1.7M8.5 15.5c2-.5 4.3-.3 6.2.6"
          />
        </svg>
      );
    case 'Apple Music':
      return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
          <defs>
            <linearGradient id="am-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FA57C1" />
              <stop offset="100%" stopColor="#FA233B" />
            </linearGradient>
          </defs>
          <rect width="22" height="22" x="1" y="1" rx="5.5" fill="url(#am-grad)" />
          <path
            fill="#FFFFFF"
            d="M16 6.2v8.1a2.3 2.3 0 1 1-1.4-2.1V8.8l-5.2 1.1v5.6a2.3 2.3 0 1 1-1.4-2.1V8.1c0-.5.35-.95.85-1.06l6.2-1.35c.55-.12.95.3.95.51z"
          />
        </svg>
      );
    case 'X':
      return (
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </span>
      );
  }
}

export function SocialMediaSection() {
  const { lang, t } = useLanguage();

  return (
    <section
      id="connect"
      className="border-t border-slate-200/80 bg-[#F8FAFC]/75 py-10 transition-colors duration-200 sm:py-14 dark:border-[#F4B41A]/20 dark:bg-[#081636]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                {t('Official Digital Channels', 'அதிகாரப்பூர்வ சமூக வலைதளங்கள்')}
              </p>
              <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#0B1E47] [text-wrap:balance] sm:text-4xl dark:text-white">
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
              className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:border-[#F4B41A] hover:shadow-lg dark:border-[#F4B41A]/20 dark:bg-[#10285A] dark:hover:border-[#F4B41A]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 shadow-xs transition-transform duration-200 group-hover:scale-105 dark:bg-[#0B1E47]">
                  <ChannelIcon platform={channel.platform} />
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
