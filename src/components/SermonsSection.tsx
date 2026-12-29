import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ListVideo,
  Maximize2,
  Play,
  Share2,
  Video,
} from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import {
  SERMONS_CHANNEL_PLAYLIST_ID,
  type SermonItem,
} from '../data/churchData';
import type { ActiveVideo } from './VideoModal';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

interface SermonsSectionProps {
  onSelectVideo: (video: ActiveVideo) => void;
  homePreview?: boolean;
}

type SermonFilter = 'all' | 'edison' | 'richie' | 'sunday';

const SERMON_FALLBACK_PHOTOS = [
  '/assets/aistudio/IMG-20220423-WA0011_338080d1.jpg',
  '/assets/aistudio/IMG-20220423-WA0024_69dcc64a.jpg',
  '/assets/aistudio/64816db9-1e03-44c9-8244-4fd2365928dc_de3e23b1.jpg',
];

function SermonThumbnail({
  youtubeId,
  alt,
  fallbackIndex = 0,
  eager = false,
}: {
  youtubeId: string;
  alt: string;
  fallbackIndex?: number;
  eager?: boolean;
}) {
  const [tier, setTier] = useState<'maxres' | 'hq' | 'local' | 'icon'>('maxres');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTier('maxres');
    setLoaded(false);
  }, [youtubeId]);

  useEffect(() => {
    if (loaded || tier === 'local' || tier === 'icon') return;
    const timer = window.setTimeout(() => {
      setTier((prev) => (prev === 'maxres' ? 'hq' : prev === 'hq' ? 'local' : prev));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [loaded, tier]);

  if (tier === 'icon') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1E47] to-[#10285A] p-6 text-center text-white">
        <Video className="h-10 w-10 text-[#F4B41A]" aria-hidden="true" />
        <p className="mt-2 font-display text-sm font-medium text-slate-100">
          Hebron Castle Church Broadcast
        </p>
      </div>
    );
  }

  const localFallback =
    SERMON_FALLBACK_PHOTOS[fallbackIndex % SERMON_FALLBACK_PHOTOS.length];

  const src =
    tier === 'maxres'
      ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`
      : tier === 'hq'
        ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
        : localFallback;

  const advanceTier = () => {
    setLoaded(false);
    setTier((prev) =>
      prev === 'maxres' ? 'hq' : prev === 'hq' ? 'local' : 'icon'
    );
  };

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={advanceTier}
      onLoad={(e) => {
        if (tier !== 'local' && e.currentTarget.naturalWidth <= 120) {
          advanceTier();
          return;
        }
        setLoaded(true);
      }}
      className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.04]"
    />
  );
}

export function SermonsSection({
  onSelectVideo,
  homePreview = false,
}: SermonsSectionProps) {
  const { lang, t } = useLanguage();
  const { selectedMediaId, autoplayMedia, clearAutoplayMedia, navigateTo } = useNavigation();
  const { sermons } = useChurchContent();
  const [activeSermonId, setActiveSermonId] = useState<string>(() => sermons[0]?.id ?? '');
  const [shouldAutoplay, setShouldAutoplay] = useState(false);
  const [playlistMode, setPlaylistMode] = useState(false);
  const [archiveFilter, setArchiveFilter] = useState<SermonFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const theaterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (homePreview || !selectedMediaId) return;
    if (sermons.some((s) => s.id === selectedMediaId)) {
      setActiveSermonId(selectedMediaId);
      setPlaylistMode(false);
      if (autoplayMedia) {
        setShouldAutoplay(true);
        clearAutoplayMedia();
      }
    }
  }, [homePreview, selectedMediaId, autoplayMedia, clearAutoplayMedia, sermons]);

  const activeSermon = useMemo(
    () => sermons.find((s) => s.id === activeSermonId) ?? sermons[0],
    [activeSermonId, sermons]
  );

  const activeIndex = useMemo(
    () => Math.max(0, sermons.findIndex((s) => s.id === activeSermon.id)),
    [activeSermon.id, sermons]
  );

  const visibleSermons = useMemo(() => {
    if (homePreview) {
      return sermons.slice(0, 3);
    }
    switch (archiveFilter) {
      case 'edison':
        return sermons.filter((s) => s.speakerPlaceholder.includes('K. B. Edison'));
      case 'richie':
        return sermons.filter((s) => s.speakerPlaceholder.includes('Richie Edison'));
      case 'sunday':
        return sermons.filter((s) => s.datePlaceholder.includes('Sunday'));
      default:
        return sermons;
    }
  }, [homePreview, archiveFilter, sermons]);

  const sermonPlaylist: ActiveVideo[] = useMemo(
    () =>
      sermons.map((s) => ({
        youtubeId: s.youtubeId,
        title: lang === 'ta' ? s.titlePlaceholderTa : s.titlePlaceholder,
        subtitle: `${lang === 'ta' ? s.speakerPlaceholderTa : s.speakerPlaceholder} · ${lang === 'ta' ? s.labelTa : s.label}`,
        externalUrl: s.url,
      })),
    [lang, sermons]
  );

  const handleSelectSermon = (sermon: SermonItem) => {
    if (homePreview) {
      navigateTo('sermons', { mediaId: sermon.id, autoplay: true });
      return;
    }
    setActiveSermonId(sermon.id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
    theaterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handlePrevSermon = () => {
    const prevIdx = (activeIndex - 1 + sermons.length) % sermons.length;
    setActiveSermonId(sermons[prevIdx].id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
  };

  const handleNextSermon = () => {
    const nextIdx = (activeIndex + 1) % sermons.length;
    setActiveSermonId(sermons[nextIdx].id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
  };

  const handleCinemaView = () => {
    onSelectVideo({
      youtubeId: activeSermon.youtubeId,
      title: lang === 'ta' ? activeSermon.titlePlaceholderTa : activeSermon.titlePlaceholder,
      subtitle: t('Hebron Castle Church · Sermon Archive', 'எபிரோன் கோட்டை திருச்சபை · தேவ செய்திகள்'),
      externalUrl: activeSermon.url,
      playlist: sermonPlaylist,
    });
  };

  const handleShare = async (sermon: SermonItem) => {
    try {
      await navigator.clipboard.writeText(sermon.url);
      setCopiedId(sermon.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const theaterEmbedSrc = playlistMode
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${SERMONS_CHANNEL_PLAYLIST_ID}&autoplay=1&rel=0`
    : `https://www.youtube-nocookie.com/embed/${activeSermon.youtubeId}?autoplay=${shouldAutoplay ? 1 : 0}&rel=0`;

  const filterTabs: { id: SermonFilter; label: string; labelTa: string }[] = [
    { id: 'all', label: `All Sermons (${sermons.length})`, labelTa: `அனைத்து செய்திகள் (${sermons.length})` },
    { id: 'edison', label: 'Bishop Rev. Dr. K. B. Edison', labelTa: 'பிஷப் ரெவ். டாக்டர் கே. பி. எடிசன்' },
    { id: 'richie', label: 'Pastor Richie Edison', labelTa: 'போதகர் ரிச்சி எடிசன்' },
    { id: 'sunday', label: 'Sunday Worship & Archive', labelTa: 'ஞாயிறு ஆராதனை தொகுப்பு' },
  ];

  const renderSermonCard = (
    sermon: SermonItem,
    index: number,
    options?: { keyPrefix?: string; cardClassName?: string }
  ) => {
    const isPlaying = !homePreview && !playlistMode && sermon.id === activeSermon.id;
    return (
      <article
        key={`${options?.keyPrefix ?? ''}${sermon.id}`}
        className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:shadow-lg dark:bg-[#10285A] ${
          isPlaying
            ? 'border-[#F4B41A] ring-2 ring-[#F4B41A]/45'
            : 'border-slate-200/90 hover:border-[#F4B41A] dark:border-[#F4B41A]/20 dark:hover:border-[#F4B41A]'
        } ${options?.cardClassName ?? ''}`}
      >
        <div className="relative aspect-video overflow-hidden bg-slate-50 dark:bg-[#081636]">
          <SermonThumbnail
            youtubeId={sermon.youtubeId}
            alt={`${sermon.label} video thumbnail`}
            fallbackIndex={index}
            eager={homePreview || index < 3}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1E47]/65 via-transparent to-transparent"
          />
          {isPlaying && (
            <span className="absolute top-3 left-3 rounded-full bg-[#F4B41A] px-2.5 py-1 font-tamil text-[11px] font-bold text-[#0B1E47] shadow-sm">
              {t('Now Playing', 'ஒளிபரப்பாகிறது')}
            </span>
          )}
          <button
            type="button"
            onClick={() => handleSelectSermon(sermon)}
            aria-label={`Watch ${sermon.label}`}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-[#F4B41A]/95 text-[#0B1E47] shadow-md backdrop-blur-sm transition-all duration-200 ease-editorial group-hover:scale-105 group-hover:bg-[#E0A10C]">
              <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <span className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
              {lang === 'ta' ? sermon.labelTa : sermon.label}
            </span>
            <h3 className="mt-1.5 font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
              {lang === 'ta' ? sermon.titlePlaceholderTa : sermon.titlePlaceholder}
            </h3>
            <p className="mt-2 font-tamil text-xs text-slate-500 dark:text-slate-300">
              {lang === 'ta'
                ? `${sermon.speakerPlaceholderTa} · ${sermon.datePlaceholderTa}`
                : `${sermon.speakerPlaceholder} · ${sermon.datePlaceholder}`}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-[#F4B41A]/15">
            <button
              type="button"
              onClick={() => handleSelectSermon(sermon)}
              className="inline-flex shrink-0 items-center gap-1.5 font-tamil text-[13px] font-semibold text-[#1B5CE6] transition-colors duration-200 hover:text-[#0B1E47] whitespace-nowrap dark:text-[#F4B41A] dark:hover:text-amber-300"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {isPlaying
                  ? t('Playing Above', 'மேலே ஒளிபரப்பாகிறது')
                  : t('Watch Sermon', 'செய்தியைக் காண்க')}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleShare(sermon)}
                aria-label={`Copy share link for ${sermon.label}`}
                className="inline-flex shrink-0 items-center gap-1 font-tamil text-xs font-medium text-slate-500 transition-colors hover:text-[#1B5CE6] whitespace-nowrap dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                {copiedId === sermon.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                    <span>{t('Copied', 'நகல்')}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Share', 'பகிர்')}</span>
                  </>
                )}
              </button>
              <a
                href={sermon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-500 transition-colors duration-200 hover:text-[#1B5CE6] whitespace-nowrap dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                <span>YouTube</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="sermons"
      className={`py-10 transition-colors duration-200 sm:py-14 ${
        homePreview
          ? 'border-t border-[#1D4E89]/15 bg-[#F5F7FA] dark:border-[#E5B52E]/20 dark:bg-[#10234F]'
          : 'bg-[#FFFFFF] dark:bg-[#10234F]'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#1D4E89] uppercase dark:text-[#E5B52E]">
                {t('Sanctuary Broadcasts', 'ஆலய ஒளிபரப்புகள்')}
              </p>
              {homePreview ? (
                <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
                  {t('Sermons & Word Ministry', 'தேவ செய்திகள் & திருவசன ஊழியம்')}
                </h2>
              ) : (
                <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10234F] [text-wrap:balance] sm:text-4xl dark:text-white">
                  {t('Sermons & Word Ministry', 'தேவ செய்திகள் & திருவசன ஊழியம்')}
                </h1>
              )}
              <GoldRule className="mt-4" />
              <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {homePreview
                  ? t(
                      'Select any recent sermon broadcast below to watch directly on our sanctuary video page or share with family and friends.',
                      'சமீபத்திய தேவ செய்திகளைத் தேர்ந்தெடுத்து நமது ஆலய காணொளிப் பக்கத்தில் நேரடியாகக் காணலாம் அல்லது பகிரலாம்.'
                    )
                  : t(
                      'Watch full sanctuary messages in the widescreen player below or browse all broadcasts from Hebron Castle Church.',
                      'கீழேயுள்ள அகலத்திரை காணொளிப் பகுதியில் முழு தேவ செய்திகளையும் கண்டு மகிழுங்கள்.'
                    )}
              </p>
            </div>

            {homePreview ? (
              <button
                type="button"
                onClick={() => navigateTo('sermons')}
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[#1D4E89] bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#1D4E89] transition-all duration-200 ease-editorial hover:bg-[#1D4E89] hover:text-white active:scale-[0.98] whitespace-nowrap dark:border-[#E5B52E]/50 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
              >
                <span>{t('View All Sermons', 'அனைத்து செய்திகளையும் காண்க')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <a
                href="http://www.youtube.com/@HebronCastleChurch/videos"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[#1D4E89] bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#1D4E89] transition-all duration-200 ease-editorial hover:bg-[#1D4E89] hover:text-white active:scale-[0.98] whitespace-nowrap dark:border-[#E5B52E]/50 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:bg-[#E5B52E] dark:hover:text-[#10234F]"
              >
                <span>{t('Official YouTube Channel', 'அதிகாரப்பூர்வ YouTube அலைவரிசை')}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>
        </Reveal>

        {/* Dedicated Page Interactive Widescreen Video Theater */}
        {!homePreview && (
          <div
            ref={theaterRef}
            className="mt-8 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-amber-900/5 dark:border-[#F4B41A]/30 dark:bg-[#10285A]"
          >
            <div className="relative aspect-video w-full bg-[#061129]">
              <iframe
                key={theaterEmbedSrc}
                src={theaterEmbedSrc}
                title={
                  playlistMode
                    ? t('Hebron Castle Church Full Channel Playlist', 'எபிரோன் கோட்டை திருச்சபை முழு காணொளித் தொகுப்பு')
                    : lang === 'ta'
                      ? activeSermon.titlePlaceholderTa
                      : activeSermon.titlePlaceholder
                }
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-[#F8FAFC]/70 px-5 py-4 lg:flex-row lg:items-center lg:px-7 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
              <div className="min-w-0">
                <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {playlistMode
                    ? t('Channel Uploads Playlist · @HebronCastleChurch', 'முழு ஒளிபரப்புத் தொகுப்பு · @HebronCastleChurch')
                    : lang === 'ta'
                      ? `${activeSermon.labelTa} · இப்போது ஒளிபரப்பாகிறது`
                      : `${activeSermon.label} · Now Playing`}
                </p>
                <h3 className="mt-1 truncate font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {playlistMode
                    ? t('Hebron Castle Church — Complete Sermon Playlist', 'எபிரோன் கோட்டை திருச்சபை — முழு தேவ செய்திகள் தொகுப்பு')
                    : lang === 'ta'
                      ? activeSermon.titlePlaceholderTa
                      : activeSermon.titlePlaceholder}
                </h3>
                {!playlistMode && (
                  <p className="mt-0.5 font-tamil text-xs text-slate-600 dark:text-slate-300">
                    {lang === 'ta'
                      ? `${activeSermon.speakerPlaceholderTa} · ${activeSermon.datePlaceholderTa}`
                      : `${activeSermon.speakerPlaceholder} · ${activeSermon.datePlaceholder}`}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevSermon}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-[#F8FAFC] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100 dark:hover:border-[#F4B41A]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Previous', 'முந்தையது')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextSermon}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-[#F8FAFC] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100 dark:hover:border-[#F4B41A]"
                >
                  <span>{t('Next Sermon', 'அடுத்த செய்தி')}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaylistMode((prev) => !prev)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-tamil text-xs font-semibold transition-colors ${
                    playlistMode
                      ? 'bg-[#0B1E47] text-[#F4B41A] dark:bg-[#F4B41A] dark:text-[#0B1E47]'
                      : 'border border-slate-200 bg-white text-[#0B1E47] hover:border-[#F4B41A] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100'
                  }`}
                >
                  <ListVideo className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {playlistMode
                      ? t('Single Sermon Mode', 'தனிச் செய்தி முறை')
                      : t('Full Channel Playlist', 'முழு அலைவரிசைப் பட்டியல்')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCinemaView}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#F4B41A] px-4 py-1.5 font-tamil text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Cinema View', 'முழுத்திரை')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Archive Filter Tabs on Dedicated Page */}
        {!homePreview && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const active = archiveFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setArchiveFilter(tab.id)}
                  className={`rounded-full px-4 py-2 font-tamil text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    active
                      ? 'bg-[#1D4E89] text-white shadow-sm dark:bg-[#E5B52E] dark:text-[#10234F]'
                      : 'border border-slate-200/90 bg-white text-[#10234F] hover:border-[#1D4E89] dark:border-[#E5B52E]/25 dark:bg-[#172B4D] dark:text-slate-200'
                  }`}
                >
                  {lang === 'ta' ? tab.labelTa : tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Sermon Video Cards */}
        {homePreview ? (
          <div className="songs-marquee-wrap mt-8 py-2">
            <div className="songs-marquee-track">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  aria-hidden={copy === 1}
                  className="flex shrink-0 gap-6 pr-6"
                >
                  {sermons.map((sermon, index) =>
                    renderSermonCard(sermon, index, {
                      keyPrefix: `copy-${copy}-`,
                      cardClassName: 'w-[300px] shrink-0 sm:w-[340px] lg:w-[360px]',
                    })
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <StaggerGrid
            depsKey={archiveFilter}
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {visibleSermons.map((sermon, index) => renderSermonCard(sermon, index))}
          </StaggerGrid>
        )}

        {homePreview ? (
          <Reveal delay={0.08}>
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => navigateTo('sermons')}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#1D4E89] px-7 py-3 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#10234F] active:scale-[0.98] whitespace-nowrap dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
              >
                <span>{t('See More Videos', 'மேலும் காணொளிகளைக் காண்க')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </Reveal>
        ) : (
          <Reveal delay={0.08}>
            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/85 px-6 py-5 sm:flex-row dark:border-[#F4B41A]/25 dark:bg-[#10285A]">
              <div>
                <p className="font-tamil font-display text-lg font-bold text-[#0B1E47] dark:text-white">
                  {t(
                    'Explore the Complete Sanctuary Video Archive',
                    'முழு ஆலய காணொளித் தொகுப்பைக் காண்க'
                  )}
                </p>
                <p className="mt-1 font-tamil text-sm text-slate-600 dark:text-slate-300">
                  {t(
                    'Play all channel uploads continuously in our player above or visit @HebronCastleChurch on YouTube.',
                    'மேலே உள்ள திரையில் முழு அலைவரிசைக் காணொளிகளையும் தொடர்ச்சியாகக் காணலாம் அல்லது YouTube-இல் பார்க்கலாம்.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPlaylistMode(true);
                    theaterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F4B41A] px-5 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm transition-colors hover:bg-[#E0A10C] whitespace-nowrap"
                >
                  <ListVideo className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Play Complete Uploads Playlist', 'முழுப் பட்டியலை இயக்கவும்')}</span>
                </button>
                <a
                  href="https://www.youtube.com/@HebronCastleChurch/videos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-slate-50 whitespace-nowrap dark:border-[#F4B41A]/35 dark:bg-[#0B1E47] dark:text-[#F4B41A]"
                >
                  <span>{t('Open @HebronCastleChurch', '@HebronCastleChurch திறக்க')}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
