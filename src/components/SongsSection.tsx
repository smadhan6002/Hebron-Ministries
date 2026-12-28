import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ListVideo,
  Maximize2,
  Music,
  Play,
  Share2,
} from 'lucide-react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import {
  SONGS_CHANNEL_PLAYLIST_ID,
  type SongItem,
} from '../data/churchData';
import type { ActiveVideo } from './VideoModal';
import { GoldRule, Reveal, StaggerGrid } from './Reveal';

interface SongsSectionProps {
  onSelectVideo: (video: ActiveVideo) => void;
  homePreview?: boolean;
}

const SONG_FALLBACK_PHOTOS = [
  '/assets/aistudio/IMG-20220423-WA0021_91be0a0d.jpg',
  '/assets/aistudio/2b01283f-ee3a-4eec-bd78-a4addc6a3a91_d3e85302.jpg',
  '/assets/aistudio/13cb0647-0961-499d-ba1b-391750ccd900_a14cb6a5.jpg',
  '/assets/aistudio/care_ministry_6385afa5.jpeg',
];

const LEGACY_HQ_SONG_IDS = new Set([
  'F00zQGHBmxc',
  'NOAUKwvlUJM',
  'E52BfbyRQFQ',
  'i9jgNay7Jp4',
  'I4Z-VA-RGlQ',
]);

function SongThumbnail({
  youtubeId,
  title,
  fallbackIndex = 0,
  eager = false,
}: {
  youtubeId: string;
  title: string;
  fallbackIndex?: number;
  eager?: boolean;
}) {
  const initialTier = LEGACY_HQ_SONG_IDS.has(youtubeId) ? 'hq' : 'maxres';
  const [tier, setTier] = useState<'maxres' | 'hq' | 'local' | 'icon'>(initialTier);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTier(LEGACY_HQ_SONG_IDS.has(youtubeId) ? 'hq' : 'maxres');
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
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1E47] to-[#10285A] p-4 text-white">
        <Music className="h-8 w-8 text-[#F4B41A]" aria-hidden="true" />
      </div>
    );
  }

  const localFallback =
    SONG_FALLBACK_PHOTOS[fallbackIndex % SONG_FALLBACK_PHOTOS.length];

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
      alt={`${title} worship song thumbnail`}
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
      className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.05]"
    />
  );
}

export function SongsSection({
  onSelectVideo,
  homePreview = false,
}: SongsSectionProps) {
  const { lang, t } = useLanguage();
  const { selectedMediaId, autoplayMedia, clearAutoplayMedia, navigateTo } = useNavigation();
  const { songs } = useChurchContent();
  const [selectedSongId, setSelectedSongId] = useState<string>(() => songs[0]?.id ?? '');
  const [homeFilterId, setHomeFilterId] = useState<string>('all');
  const [shouldAutoplay, setShouldAutoplay] = useState(false);
  const [playlistMode, setPlaylistMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const theaterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (homePreview || !selectedMediaId) return;
    if (songs.some((s) => s.id === selectedMediaId)) {
      setSelectedSongId(selectedMediaId);
      setPlaylistMode(false);
      if (autoplayMedia) {
        setShouldAutoplay(true);
        clearAutoplayMedia();
      }
    }
  }, [homePreview, selectedMediaId, autoplayMedia, clearAutoplayMedia, songs]);

  const selectedSong = useMemo(
    () => songs.find((s) => s.id === selectedSongId) ?? songs[0],
    [selectedSongId, songs]
  );

  const activeIndex = useMemo(
    () => Math.max(0, songs.findIndex((s) => s.id === selectedSong.id)),
    [selectedSong.id, songs]
  );

  const visibleSongs = useMemo(
    () => (homePreview ? songs.slice(0, 4) : songs),
    [homePreview, songs]
  );

  const songPlaylist: ActiveVideo[] = useMemo(
    () =>
      songs.map((s) => ({
        youtubeId: s.youtubeId,
        title: lang === 'ta' ? s.titleTa : s.title,
        subtitle: t('Hebron Songs · Worship Music', 'எபிரோன் பாடல்கள் · ஆராதனை கீதங்கள்'),
        externalUrl: s.url,
      })),
    [lang, t, songs]
  );

  const handlePlay = (song: SongItem) => {
    if (homePreview) {
      navigateTo('songs', { mediaId: song.id, autoplay: true });
      return;
    }
    setSelectedSongId(song.id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
    theaterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handlePrevSong = () => {
    const prevIdx = (activeIndex - 1 + songs.length) % songs.length;
    setSelectedSongId(songs[prevIdx].id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
  };

  const handleNextSong = () => {
    const nextIdx = (activeIndex + 1) % songs.length;
    setSelectedSongId(songs[nextIdx].id);
    setPlaylistMode(false);
    setShouldAutoplay(true);
  };

  const handleCinemaView = () => {
    onSelectVideo({
      youtubeId: selectedSong.youtubeId,
      title: lang === 'ta' ? selectedSong.titleTa : selectedSong.title,
      subtitle: t('Hebron Songs · Worship Music', 'எபிரோன் பாடல்கள் · ஆராதனை கீதங்கள்'),
      externalUrl: selectedSong.url,
      playlist: songPlaylist,
    });
  };

  const handleShareSong = async (song: SongItem) => {
    try {
      await navigator.clipboard.writeText(song.url);
      setCopiedId(song.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const theaterEmbedSrc = playlistMode
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${SONGS_CHANNEL_PLAYLIST_ID}&autoplay=1&rel=0`
    : `https://www.youtube-nocookie.com/embed/${selectedSong.youtubeId}?autoplay=${shouldAutoplay ? 1 : 0}&rel=0`;

  const renderSongCard = (
    song: SongItem,
    index: number,
    options?: { keyPrefix?: string; cardClassName?: string }
  ) => {
    const isSelected = homePreview
      ? song.id === selectedSongId
      : !playlistMode && song.id === selectedSongId;
    return (
      <article
        key={`${options?.keyPrefix ?? ''}${song.id}`}
        className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-[transform,border-color,box-shadow] duration-200 ease-editorial hover:-translate-y-1 hover:shadow-lg dark:bg-[#10285A] ${
          isSelected
            ? 'border-[#F4B41A] ring-2 ring-[#F4B41A]/40'
            : 'border-slate-200/80 hover:border-[#F4B41A] dark:border-[#F4B41A]/20 dark:hover:border-[#F4B41A]'
        } ${options?.cardClassName ?? ''}`}
      >
        <div className="relative aspect-video overflow-hidden bg-slate-50 dark:bg-[#081636]">
          <SongThumbnail
            youtubeId={song.youtubeId}
            title={song.title}
            fallbackIndex={index}
            eager={homePreview || index < 4}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1E47]/65 via-transparent to-transparent"
          />
          {!homePreview && isSelected && (
            <span className="absolute top-3 left-3 rounded-full bg-[#F4B41A] px-2.5 py-1 font-tamil text-[11px] font-bold text-[#0B1E47] shadow-sm">
              {t('Playing', 'ஒலிக்கிறது')}
            </span>
          )}
          <button
            type="button"
            onClick={() => handlePlay(song)}
            aria-label={`Play ${song.title}`}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-[#F4B41A]/95 text-[#0B1E47] shadow-md backdrop-blur-sm transition-transform duration-200 ease-editorial group-hover:scale-105 group-hover:bg-[#E0A10C]">
              <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 xl:p-5">
          <div>
            <p className="font-tamil text-xs font-medium text-[#1B5CE6] dark:text-[#F4B41A]">
              {t(
                `Song ${String(index + 1).padStart(2, '0')} · Hebron Songs`,
                `பாடல் ${String(index + 1).padStart(2, '0')} · எபிரோன் கீதங்கள்`
              )}
            </p>
            <h3 className="mt-1 truncate font-tamil font-display text-lg font-bold text-[#0B1E47] xl:text-xl dark:text-white">
              {lang === 'ta' ? song.titleTa : song.title}
            </h3>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-[#F4B41A]/15">
            <button
              type="button"
              onClick={() => handlePlay(song)}
              className="inline-flex shrink-0 items-center gap-1.5 font-tamil text-[13px] font-semibold text-[#1B5CE6] transition-colors duration-200 hover:text-[#0B1E47] whitespace-nowrap dark:text-[#F4B41A] dark:hover:text-amber-300"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {!homePreview && isSelected
                  ? t('Playing Above', 'மேலே ஒலிக்கிறது')
                  : t('Watch & Listen', 'பாடலைக் கேட்க')}
              </span>
            </button>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleShareSong(song)}
                aria-label={`Copy share link for ${song.title}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1B5CE6] dark:text-slate-300 dark:hover:text-[#F4B41A]"
              >
                {copiedId === song.id ? (
                  <Check className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <a
                href={song.url}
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
      id="songs"
      className={`bg-[#FFFFFF] py-10 transition-colors duration-200 sm:py-14 dark:bg-[#10091A] ${
        homePreview ? 'border-t border-[#8B1E3F]/15 dark:border-[#D4AF65]/20' : ''
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-tamil text-xs font-semibold tracking-[0.18em] text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
                {t('Sacred Praise & Worship', 'பரிசுத்த துதி & ஆராதனை')}
              </p>
              {homePreview ? (
                <h2 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10091A] [text-wrap:balance] sm:text-4xl dark:text-white">
                  {t('Hebron Songs & Worship Music', 'எபிரோன் பாடல்கள் & ஆராதனை கீதங்கள்')}
                </h2>
              ) : (
                <h1 className="mt-2 font-tamil font-display text-3xl font-bold tracking-tight text-[#10091A] [text-wrap:balance] sm:text-4xl dark:text-white">
                  {t('Hebron Songs & Worship Music', 'எபிரோன் பாடல்கள் & ஆராதனை கீதங்கள்')}
                </h1>
              )}
              <GoldRule className="mt-4" />
              <p className="mt-4 font-tamil text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {homePreview
                  ? t(
                      'Select any Tamil worship hymn below to play directly inside our Hebron Songs page or browse our complete song collection.',
                      'கீழேயுள்ள தமிழ் ஆராதனைப் பாடல்களைத் தேர்ந்தெடுத்து நமது எபிரோன் பாடல்கள் பக்கத்தில் கேட்டு மகிழுங்கள்.'
                    )
                  : t(
                      'Listen to all original Tamil worship hymns and devotional recordings in our worship video player below.',
                      'கீழேயுள்ள பாடல் திரையில் எபிரோன் தமிழ் ஆராதனைப் பாடல்கள் மற்றும் பக்தி கீதங்களைக் கேட்டு மகிழுங்கள்.'
                    )}
              </p>
            </div>

            {homePreview ? (
              <button
                type="button"
                onClick={() => navigateTo('songs')}
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#8B1E3F] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#9B1C31] active:scale-[0.98] whitespace-nowrap dark:bg-[#D4AF65] dark:text-[#10091A] dark:hover:bg-[#e3c179]"
              >
                <span>{t('Explore All Hebron Songs', 'அனைத்து எபிரோன் பாடல்களும்')}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <a
                href="https://www.youtube.com/@songsofhebron"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#8B1E3F] px-5 py-2.5 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#9B1C31] active:scale-[0.98] whitespace-nowrap dark:bg-[#D4AF65] dark:text-[#10091A] dark:hover:bg-[#e3c179]"
              >
                <span>{t('Official @songsofhebron', 'அதிகாரப்பூர்வ @songsofhebron')}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>
        </Reveal>

        {/* Dedicated Page Interactive Worship Theater */}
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
                    ? t('Hebron Songs Complete Playlist', 'எபிரோன் பாடல்கள் முழுத் தொகுப்பு')
                    : lang === 'ta'
                      ? selectedSong.titleTa
                      : selectedSong.title
                }
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-[#F8FAFC]/75 px-5 py-4 lg:flex-row lg:items-center lg:px-7 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
              <div className="min-w-0">
                <p className="font-tamil text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                  {playlistMode
                    ? t('Channel Playlist · @songsofhebron', 'முழுப் பாடல் பட்டியல் · @songsofhebron')
                    : t(
                        `Track ${String(activeIndex + 1).padStart(2, '0')} of ${songs.length} · Now Playing`,
                        `பாடல் ${String(activeIndex + 1).padStart(2, '0')} / ${songs.length} · இப்போது ஒலிக்கிறது`
                      )}
                </p>
                <h3 className="mt-1 truncate font-tamil font-display text-xl font-bold text-[#0B1E47] dark:text-white">
                  {playlistMode
                    ? t('Hebron Songs — Complete Worship Collection', 'எபிரோன் பாடல்கள் — முழு ஆராதனைத் தொகுப்பு')
                    : lang === 'ta'
                      ? selectedSong.titleTa
                      : selectedSong.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevSong}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-[#F8FAFC] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Previous', 'முந்தையது')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextSong}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-tamil text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-[#F8FAFC] dark:border-[#F4B41A]/30 dark:bg-[#10285A] dark:text-slate-100"
                >
                  <span>{t('Next Track', 'அடுத்த பாடல்')}</span>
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
                      ? t('Single Track Mode', 'தனிப் பாடல் முறை')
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

        {/* Interactive Worship Quick-Bar on Home */}
        {homePreview && (
          <Reveal delay={0.05} className="mt-8">
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#8B1E3F]/15 bg-[#FCF8F9] px-5 py-4 sm:flex-row sm:items-center dark:border-[#D4AF65]/25 dark:bg-[#1B102C]">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D4AF65] text-[#10091A] shadow-sm">
                  <Disc3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-tamil text-xs font-semibold tracking-wider text-[#8B1E3F] uppercase dark:text-[#D4AF65]">
                    {t('Selected Worship Track', 'தேர்ந்தெடுக்கப்பட்ட பாடல்')}
                  </p>
                  <p className="font-tamil font-display text-lg font-bold text-[#10091A] dark:text-white">
                    {lang === 'ta' ? selectedSong.titleTa : selectedSong.title}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
                <button
                  type="button"
                  onClick={() => setHomeFilterId('all')}
                  className={`rounded-full px-3.5 py-1.5 font-tamil text-xs font-semibold whitespace-nowrap transition-colors ${
                    homeFilterId === 'all'
                      ? 'bg-[#8B1E3F] text-white dark:bg-[#D4AF65] dark:text-[#10091A]'
                      : 'border border-slate-200 bg-white text-[#10091A] hover:border-[#8B1E3F] dark:border-[#D4AF65]/30 dark:bg-[#10091A] dark:text-slate-200'
                  }`}
                >
                  {t('All', 'அனைத்தும்')}
                </button>
                {visibleSongs.map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => {
                      setHomeFilterId(song.id);
                      setSelectedSongId(song.id);
                    }}
                    className={`rounded-full px-3.5 py-1.5 font-tamil text-xs font-semibold whitespace-nowrap transition-colors ${
                      homeFilterId === song.id
                        ? 'bg-[#8B1E3F] text-white dark:bg-[#D4AF65] dark:text-[#10091A]'
                        : 'border border-slate-200 bg-white text-[#10091A] hover:border-[#8B1E3F] dark:border-[#D4AF65]/30 dark:bg-[#10091A] dark:text-slate-200'
                    }`}
                  >
                    {lang === 'ta' ? song.titleTa : song.title}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handlePlay(selectedSong)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D4AF65] px-4 py-1.5 font-tamil text-xs font-bold text-[#10091A] transition-colors hover:bg-[#c19948] whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{t('Play Now', 'இப்போது கேட்க')}</span>
                </button>
              </div>
            </div>
          </Reveal>
        )}

        {homePreview ? (
          homeFilterId === 'all' ? (
            <div className="songs-marquee-wrap mt-8 py-2">
              <div className="songs-marquee-track">
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy === 1}
                    className="flex shrink-0 gap-5 pr-5"
                  >
                    {songs.map((song, index) =>
                      renderSongCard(song, index, {
                        keyPrefix: `copy-${copy}-`,
                        cardClassName: 'w-[280px] shrink-0 sm:w-[300px] lg:w-[320px]',
                      })
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
              {songs
                .map((song, index) => ({ song, index }))
                .filter(({ song }) => song.id === homeFilterId)
                .map(({ song, index }) => renderSongCard(song, index))}
            </div>
          )
        ) : (
          <StaggerGrid
            depsKey="all-songs"
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4"
          >
            {visibleSongs.map((song, index) => renderSongCard(song, index))}
          </StaggerGrid>
        )}

        {homePreview ? (
          <Reveal delay={0.08}>
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => navigateTo('songs')}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#8B1E3F] px-7 py-3 font-tamil text-sm font-bold text-white shadow-sm transition-all duration-200 ease-editorial hover:bg-[#9B1C31] active:scale-[0.98] whitespace-nowrap dark:bg-[#D4AF65] dark:text-[#10091A] dark:hover:bg-[#e3c179]"
              >
                <span>{t('View More Songs', 'மேலும் பாடல்களைக் காண்க')}</span>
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
                    'Stream the Full Hebron Songs Worship Library',
                    'முழு எபிரோன் பாடல்கள் தொகுப்பைக் கேளுங்கள்'
                  )}
                </p>
                <p className="mt-1 font-tamil text-sm text-slate-600 dark:text-slate-300">
                  {t(
                    'Play all songs continuously in the theater above or visit @songsofhebron on YouTube.',
                    'மேலே உள்ள திரையில் அனைத்துப் பாடல்களையும் தொடர்ச்சியாகக் கேட்கலாம் அல்லது YouTube-இல் பார்க்கலாம்.'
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
                  <span>{t('Play Complete Songs Playlist', 'முழுப் பாடல் பட்டியலை இயக்கவும்')}</span>
                </button>
                <a
                  href="https://www.youtube.com/@songsofhebron"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:bg-slate-50 whitespace-nowrap dark:border-[#F4B41A]/35 dark:bg-[#0B1E47] dark:text-[#F4B41A]"
                >
                  <span>{t('Open @songsofhebron', '@songsofhebron திறக்க')}</span>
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
