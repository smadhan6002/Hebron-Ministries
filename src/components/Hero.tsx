import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { useTheme } from '../context/ThemeContext';
import { CHURCH_INFO } from '../data/churchData';
import { prefersReducedMotion } from '../lib/gsapConfig';
import { CircularCarousel } from './CircularCarousel';
import { DesktopCoverflowBanner } from './DesktopCoverflowBanner';

interface HeroProps {
  onOpenVisitModal?: () => void;
}

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';
const DESKTOP_COVERFLOW_QUERY = '(min-width: 1024px)';
const SLIDE_DURATION_MS = 5000;
const CROSSFADE_CLEANUP_MS = 1120;

interface HeroSlideView {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  objectPosition: string;
}

const SLIDE_OBJECT_POSITIONS: ReadonlyArray<[string, string]> = [
  ['2b01283f-ee3a-4eec-bd78-a4addc6a3a91', '50% 22%'],
  ['IMG-20220423-WA0011', '50% 28%'],
  ['IMG-20220423-WA0021', '50% 30%'],
  ['IMG-20220423-WA0024', '50% 36%'],
  ['gideon-army-group', '50% 26%'],
  ['64816db9-1e03-44c9-8244-4fd2365928dc', '50% 34%'],
  ['13cb0647-0961-499d-ba1b-391750ccd900', '50% 28%'],
  ['care_ministry', '50% 24%'],
  ['Branch_church', '50% 42%'],
];

function resolveSlideObjectPosition(src: string): string {
  const matched = SLIDE_OBJECT_POSITIONS.find(([token]) => src.includes(token));
  return matched ? matched[1] : 'center';
}

interface HeroControlsProps {
  items: HeroSlideView[];
  activeIndex: number;
  manualPaused: boolean;
  compact?: boolean;
  onSelectSlide: (index: number) => void;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  tablistLabel: string;
  playLabel: string;
  pauseLabel: string;
  prevLabel: string;
  nextLabel: string;
}

function HeroControls({
  items,
  activeIndex,
  manualPaused,
  compact = false,
  onSelectSlide,
  onTogglePause,
  onPrev,
  onNext,
  tablistLabel,
  playLabel,
  pauseLabel,
  prevLabel,
  nextLabel,
}: HeroControlsProps) {
  const slideCount = items.length;
  const btnClass = compact
    ? 'inline-flex h-7 w-7 min-[360px]:h-8 min-[360px]:w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-[#E5B52E] hover:text-[#10234F]'
    : 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#10234F]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#E5B52E] hover:text-[#10234F]';

  return (
    <>
      <div
        role="tablist"
        aria-label={tablistLabel}
        className={
          compact
            ? 'flex flex-wrap items-center gap-1 min-[360px]:gap-1.5'
            : 'flex items-center gap-1.5 rounded-full border border-white/20 bg-[#10234F]/65 px-2.5 py-1.5 backdrop-blur-sm'
        }
      >
        {items.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={`${compact ? 'm' : 'd'}-${slide.src}-${idx}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => onSelectSlide(idx)}
              className={`${compact ? 'h-1.5' : 'h-2'} rounded-full transition-all duration-300 ${
                active
                  ? compact
                    ? 'w-4 bg-[#E5B52E] min-[360px]:w-5'
                    : 'w-6 bg-[#E5B52E]'
                  : compact
                    ? 'w-1.5 bg-white/40 hover:bg-white/75'
                    : 'w-2 bg-white/45 hover:bg-white/80'
              }`}
            />
          );
        })}
      </div>

      <div
        className={`flex shrink-0 items-center ${
          compact ? 'gap-1.5 min-[360px]:gap-2' : 'gap-3'
        }`}
      >
        <span
          aria-live="polite"
          className={`font-mono font-semibold text-[#E5B52E] tabular-nums ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(slideCount).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={onTogglePause}
          aria-pressed={manualPaused}
          aria-label={manualPaused ? playLabel : pauseLabel}
          className={btnClass}
        >
          {manualPaused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onPrev}
          aria-label={prevLabel}
          className={btnClass}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label={nextLabel}
          className={btnClass}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

function SlideCanvas({
  item,
  interactive = false,
  onClick,
}: {
  item: HeroSlideView;
  interactive?: boolean;
  onClick?: () => void;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={item.src}
        alt={interactive ? item.alt : ''}
        aria-hidden={interactive ? undefined : true}
        fetchPriority={interactive ? 'high' : undefined}
        decoding="async"
        referrerPolicy="no-referrer"
        onClick={onClick}
        style={{ objectPosition: item.objectPosition }}
        className={`hero-kenburns-zoom block h-full w-full max-w-none object-cover ${
          interactive ? 'cursor-pointer' : ''
        }`}
      />
    </div>
  );
}

function useIsMobileHero(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isMobile;
}

interface BannerLayerProps {
  items: HeroSlideView[];
  lightboxOpen: boolean;
  onOpenLightbox: (index: number) => void;
}

function MobileBannerCarousel({
  items,
  lightboxOpen,
  onOpenLightbox,
}: BannerLayerProps) {
  const { theme } = useTheme();
  const [activeMobileSlide, setActiveMobileSlide] = useState(0);
  const [carouselCardWidth, setCarouselCardWidth] = useState(() => {
    if (typeof window === 'undefined') return 460;
    return window.innerWidth < 640 ? 460 : 640;
  });

  useEffect(() => {
    const updateWidth = () => {
      setCarouselCardWidth(window.innerWidth < 640 ? 460 : 640);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  return (
    <div className="relative h-[300px] w-full text-[#0B1E47] sm:h-[380px] dark:text-[#F8FAFC]">
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro="rise"
        cardWidth={carouselCardWidth}
        aspectRatio={carouselCardWidth <= 500 ? 1.68 : 1.85}
        gap={10}
        tilt={-2.5}
        perspective={1750}
        speed={8}
        interval={5}
        direction="left"
        autoplay={lightboxOpen ? 'off' : 'step'}
        draggable
        pauseOnHover
        focusOnClick
        parallax={0.22}
        depthFade={0.42}
        fadeColor={theme === 'dark' ? '#10234F' : '#FFFFFF'}
        innerShade={theme === 'dark' ? 0.55 : 0.72}
        cornerRadius={14}
        captions
        onChange={setActiveMobileSlide}
        onItemClick={(_item, index) => {
          if (index === activeMobileSlide) {
            onOpenLightbox(index);
          }
        }}
      />
    </div>
  );
}

function DesktopKenBurnsBanner({
  items: carouselItems,
  lightboxOpen,
  onOpenLightbox,
  tablistLabel,
  playLabel,
  pauseLabel,
  prevLabel,
  nextLabel,
}: BannerLayerProps & {
  tablistLabel: string;
  playLabel: string;
  pauseLabel: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [slideGens, setSlideGens] = useState<Record<number, number>>({});
  const [hasInteracted, setHasInteracted] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  const cleanupTimerRef = useRef<number | null>(null);

  const slideCount = carouselItems.length;
  const activeIndex = slideCount > 0 ? currentIndex % slideCount : 0;
  const outgoingIndex =
    previousIndex !== null && slideCount > 0 && previousIndex !== activeIndex
      ? previousIndex % slideCount
      : null;

  const isPaused =
    manualPaused || hoverPaused || !tabVisible || lightboxOpen;

  const goToSlide = useCallback(
    (nextRawIndex: number, explicitDirection?: 'next' | 'prev') => {
      if (slideCount <= 1) return;
      const normalized = ((nextRawIndex % slideCount) + slideCount) % slideCount;
      if (normalized === activeIndex) return;

      const resolvedDirection =
        explicitDirection ??
        (nextRawIndex < activeIndex ? 'prev' : 'next');
      setSlideDirection(resolvedDirection);
      setHasInteracted(true);
      setSlideGens((prev) => ({
        ...prev,
        [normalized]: (prev[normalized] ?? 0) + 1,
      }));

      if (prefersReducedMotion()) {
        setPreviousIndex(null);
        setCurrentIndex(normalized);
        return;
      }

      setPreviousIndex(activeIndex);
      setCurrentIndex(normalized);

      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
      cleanupTimerRef.current = window.setTimeout(() => {
        setPreviousIndex(null);
      }, CROSSFADE_CLEANUP_MS);
    },
    [activeIndex, slideCount]
  );

  const handlePrev = useCallback(() => {
    goToSlide(activeIndex - 1, 'prev');
  }, [activeIndex, goToSlide]);

  const handleNext = useCallback(() => {
    goToSlide(activeIndex + 1, 'next');
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
    };
  }, []);

  // Pause Ken Burns animation & slideshow timer when browser tab is inactive
  useEffect(() => {
    const handleVisibility = () => {
      setTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Preload immediate adjacent slides (+1 and -1) for seamless next/prev & wrap transitions
  useEffect(() => {
    if (slideCount <= 1) return;
    const indicesToPreload = [
      (activeIndex + 1) % slideCount,
      (activeIndex - 1 + slideCount) % slideCount,
    ];
    for (const idx of indicesToPreload) {
      const candidate = carouselItems[idx];
      if (!candidate?.src) continue;
      const preloader = new Image();
      preloader.decoding = 'async';
      preloader.src = candidate.src;
    }
  }, [activeIndex, carouselItems, slideCount]);

  // Automatic 5.8s slideshow cadence (resets cleanly on manual navigation)
  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    const timer = window.setTimeout(() => {
      goToSlide(activeIndex + 1);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, goToSlide, isPaused, slideCount]);

  const activeItem = carouselItems[activeIndex];
  const outgoingItem =
    outgoingIndex !== null ? carouselItems[outgoingIndex] : null;

  if (!activeItem) return null;

  return (
    <div
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={(e) => {
        if (
          e.target instanceof HTMLElement &&
          e.target.matches(':focus-visible')
        ) {
          setHoverPaused(true);
        }
      }}
      onBlur={() => setHoverPaused(false)}
      className="relative w-full select-none"
    >
      {/* Full-Bleed Cinematic Ken Burns + Crossfade Stage */}
      <div className="relative h-[450px] w-full overflow-hidden bg-[#10234F] lg:h-[510px] xl:h-[560px]">
        {/* Outgoing Slide Layer: keeps continuous Ken Burns scale while crossfading out */}
        {outgoingItem && outgoingIndex !== null && (
          <div
            key={`hero-slide-${outgoingIndex}-${slideGens[outgoingIndex] ?? 0}`}
            data-paused={isPaused ? 'true' : 'false'}
            data-direction={slideDirection}
            className="hero-slide-layer hero-slide-leaving pointer-events-none absolute inset-0 z-10 h-full w-full overflow-hidden"
          >
            <SlideCanvas item={outgoingItem} />
          </div>
        )}

        {/* Incoming Active Slide Layer: crossfades/parallax slides in cleanly */}
        <div
          key={`hero-slide-${activeIndex}-${slideGens[activeIndex] ?? 0}`}
          data-paused={isPaused ? 'true' : 'false'}
          data-direction={slideDirection}
          className={`hero-slide-layer ${
            hasInteracted ? 'hero-slide-entering' : ''
          } absolute inset-0 z-20 h-full w-full overflow-hidden`}
        >
          <SlideCanvas
            item={activeItem}
            interactive
            onClick={() => onOpenLightbox(activeIndex)}
          />
        </div>

        {/* Existing Bottom Scrim Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-32 bg-gradient-to-t from-[#0B1E47]/92 via-[#0B1E47]/48 to-transparent sm:h-40"
        />

        {/* Caption + Desktop Controls Overlay */}
        <div className="absolute inset-x-0 bottom-0 z-40 flex items-end justify-between gap-4 px-6 pb-5 text-white lg:px-10 lg:pb-6 xl:px-14">
          <div
            key={`caption-${activeIndex}-${slideGens[activeIndex] ?? 0}`}
            className="hero-caption-enter min-w-0"
          >
            <p className="font-tamil font-display text-xl font-bold leading-snug text-white drop-shadow-xs lg:text-2xl">
              {activeItem.title}
            </p>
            <p className="mt-0.5 font-tamil text-sm text-slate-200">
              {activeItem.subtitle}
            </p>
          </div>

          {/* Desktop / Tablet Controls */}
          <div className="flex shrink-0 items-center gap-3">
            <HeroControls
              items={carouselItems}
              activeIndex={activeIndex}
              manualPaused={manualPaused}
              onSelectSlide={(idx) => goToSlide(idx)}
              onTogglePause={() => {
                setManualPaused((prev) => {
                  const next = !prev;
                  if (!next) setHoverPaused(false);
                  return next;
                });
              }}
              onPrev={handlePrev}
              onNext={handleNext}
              tablistLabel={tablistLabel}
              playLabel={playLabel}
              pauseLabel={pauseLabel}
              prevLabel={prevLabel}
              nextLabel={nextLabel}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function useIsDesktopCoverflow(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(DESKTOP_COVERFLOW_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_COVERFLOW_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

export function Hero({ onOpenVisitModal }: HeroProps) {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { sanctuaryBanners } = useChurchContent();
  const slides = useMemo(
    () => sanctuaryBanners.filter((s) => s.published !== false),
    [sanctuaryBanners]
  );
  const isMobileHero = useIsMobileHero();
  const isDesktopCoverflow = useIsDesktopCoverflow();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const carouselItems = useMemo(
    () =>
      slides.map((slide) => ({
        src: slide.src,
        alt: slide.alt,
        title: lang === 'ta' ? slide.captionTa : slide.caption,
        subtitle: (lang === 'ta' ? slide.subtitleTa : slide.subtitle) || '',
        objectPosition: resolveSlideObjectPosition(slide.src),
      })),
    [lang, slides]
  );

  // Lightbox keyboard navigation & body scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % slides.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + slides.length) % slides.length
        );
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex, slides.length]);

  return (
    <section
      id="home"
      aria-label={t('Homepage worship showcase', 'முகப்பு ஆராதனை காட்சிகள்')}
      className="overflow-hidden bg-[#FFFFFF] pt-0 pb-8 transition-colors duration-200 sm:pb-10 dark:bg-[#10234F]"
    >
      <h1 className="sr-only">{CHURCH_INFO.name}</h1>

      {carouselItems.length > 0 &&
        (isMobileHero ? (
          <MobileBannerCarousel
            items={carouselItems}
            lightboxOpen={lightboxIndex !== null}
            onOpenLightbox={setLightboxIndex}
          />
        ) : isDesktopCoverflow ? (
          <DesktopCoverflowBanner
            items={carouselItems}
            lightboxOpen={lightboxIndex !== null}
            onOpenLightbox={setLightboxIndex}
            tablistLabel={t(
              'Homepage slide indicators',
              'முகப்பு ஸ்லைடு குறிகள்'
            )}
            playLabel={t('Play slideshow', 'ஸ்லைடுஷோவை இயக்கு')}
            pauseLabel={t('Pause slideshow', 'ஸ்லைடுஷோவை இடைநிறுத்து')}
            prevLabel={t('Previous slide', 'முந்தைய ஸ்லைடு')}
            nextLabel={t('Next slide', 'அடுத்த ஸ்லைடு')}
          />
        ) : (
          <DesktopKenBurnsBanner
            items={carouselItems}
            lightboxOpen={lightboxIndex !== null}
            onOpenLightbox={setLightboxIndex}
            tablistLabel={t(
              'Homepage slide indicators',
              'முகப்பு ஸ்லைடு குறிகள்'
            )}
            playLabel={t('Play slideshow', 'ஸ்லைடுஷோவை இயக்கு')}
            pauseLabel={t('Pause slideshow', 'ஸ்லைடுஷோவை இடைநிறுத்து')}
            prevLabel={t('Previous slide', 'முந்தைய ஸ்லைடு')}
            nextLabel={t('Next slide', 'அடுத்த ஸ்லைடு')}
          />
        ))}

      {/* Existing Action Strip */}
      <div className="mt-4 w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            data-hero-cta
            type="button"
            onClick={() => navigateTo('services')}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#E5B52E] px-6 py-2.5 font-tamil text-sm font-bold text-[#10234F] shadow-sm shadow-[#E5B52E]/25 transition-all duration-200 ease-editorial hover:bg-[#D4A017] active:scale-[0.98] whitespace-nowrap dark:bg-[#E5B52E] dark:text-[#10234F] dark:hover:bg-[#F4C438]"
          >
            {t('Join Our Worship', 'ஆராதனையில் இணையுங்கள்')}
          </button>
          <button
            data-hero-cta
            type="button"
            onClick={() => {
              if (onOpenVisitModal) {
                onOpenVisitModal();
              } else {
                navigateTo('contact');
              }
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#1D4E89]/35 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#10234F] shadow-xs transition-all duration-200 ease-editorial hover:border-[#1D4E89] hover:bg-[#F5F7FA] active:scale-[0.98] whitespace-nowrap dark:border-[#E5B52E]/40 dark:bg-[#172B4D] dark:text-[#E5B52E] dark:hover:border-[#E5B52E]"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{t('Plan a Visit', 'வருகையைத் திட்டமிடுங்கள்')}</span>
          </button>
        </div>
      </div>

      {/* Sanctuary Photo Full-View Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && slides[lightboxIndex] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={slides[lightboxIndex].caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E47]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#E5B52E]/35 bg-[#10234F] shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full bg-black">
                <img
                  src={slides[lightboxIndex].src}
                  alt={slides[lightboxIndex].alt}
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo preview"
                  className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10234F]/85 text-white transition-colors hover:bg-[#E5B52E] hover:text-[#10234F]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous sanctuary photo"
                  className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#10234F]/85 text-white transition-colors hover:bg-[#E5B52E] hover:text-[#10234F]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % slides.length)
                  }
                  aria-label="Next sanctuary photo"
                  className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#10234F]/85 text-white transition-colors hover:bg-[#E5B52E] hover:text-[#10234F]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-white">
                <div>
                  <p className="font-tamil text-sm font-semibold">
                    {lang === 'ta'
                      ? slides[lightboxIndex].captionTa
                      : slides[lightboxIndex].caption}
                  </p>
                  <p className="font-tamil text-xs text-slate-300">
                    {lang === 'ta'
                      ? slides[lightboxIndex].subtitleTa
                      : slides[lightboxIndex].subtitle}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#E5B52E] tabular-nums">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(slides.length).padStart(2, '0')}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
