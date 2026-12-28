import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import { useTheme } from '../context/ThemeContext';
import { CHURCH_INFO } from '../data/churchData';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from '../lib/gsapConfig';
import { CircularCarousel } from './CircularCarousel';

interface HeroProps {
  onOpenVisitModal?: () => void;
}

const SLIDE_DURATION_MS = 7500;

export function Hero({ onOpenVisitModal }: HeroProps) {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { theme } = useTheme();
  const { photos: slides } = useChurchContent();

  const [activeSlide, setActiveSlide] = useState(0);
  const [desktopSlide, setDesktopSlide] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [carouselCardWidth, setCarouselCardWidth] = useState(() => {
    if (typeof window === 'undefined') return 1180;
    if (window.innerWidth < 640) return 460;
    if (window.innerWidth < 1024) return 820;
    if (window.innerWidth < 1280) return 1040;
    return 1180;
  });

  const heroIdentityRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (window.innerWidth < 640) setCarouselCardWidth(460);
      else if (window.innerWidth < 1024) setCarouselCardWidth(820);
      else if (window.innerWidth < 1280) setCarouselCardWidth(1040);
      else setCarouselCardWidth(1180);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const carouselItems = useMemo(
    () =>
      slides.map((slide) => ({
        src: slide.src,
        alt: slide.alt,
        title: lang === 'ta' ? slide.captionTa : slide.caption,
        subtitle: lang === 'ta' ? slide.subtitleTa : slide.subtitle,
      })),
    [lang, slides]
  );

  // Automatic 7.5-second slide interval (paused on hover, focus, manual pause, or open modal)
  useEffect(() => {
    if (slides.length <= 1 || lightboxIndex !== null || sliderPaused) return;
    const timer = window.setInterval(() => {
      setDesktopSlide((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, lightboxIndex, sliderPaused]);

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

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const heroCtx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-cta]',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          delay: 0.15,
        }
      );
    }, heroIdentityRef);

    return () => {
      heroCtx.revert();
    };
  }, []);

  const currentDesktopIndex =
    carouselItems.length > 0 ? desktopSlide % carouselItems.length : 0;
  const activeItem = carouselItems[currentDesktopIndex];

  return (
    <section
      id="home"
      ref={heroIdentityRef}
      className="overflow-hidden bg-[#FFFFFF] pt-0 pb-8 transition-colors duration-200 sm:pb-10 dark:bg-[#10091A]"
    >
      <h1 className="sr-only">{CHURCH_INFO.name}</h1>

      {/* Mobile & Tablet View (< 1024px): Uncropped 3D Carousel */}
      <div className="relative h-[300px] w-full text-[#0B1E47] sm:h-[420px] lg:hidden dark:text-[#F8FAFC]">
        <CircularCarousel
          items={carouselItems}
          preset="cylinder"
          intro="rise"
          cardWidth={carouselCardWidth}
          aspectRatio={carouselCardWidth <= 500 ? 1.68 : 1.85}
          gap={10}
          tilt={-2.5}
          perspective={1750}
          speed={8}
          interval={7.5}
          autoplay={sliderPaused ? 'off' : 'step'}
          draggable
          pauseOnHover
          focusOnClick
          parallax={0.22}
          depthFade={0.42}
          fadeColor={theme === 'dark' ? '#10091A' : '#FFFFFF'}
          innerShade={theme === 'dark' ? 0.55 : 0.72}
          cornerRadius={14}
          captions
          onChange={setActiveSlide}
          onItemClick={(_item, index) => {
            if (index === activeSlide) {
              setLightboxIndex(index);
            }
          }}
        />
      </div>

      {/* Desktop View (>= 1024px): Full-Width 7.5s Non-Cropping Slideshow */}
      {carouselItems.length > 0 && activeItem && (
        <div
          className="hidden lg:block"
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
          onFocus={() => setSliderPaused(true)}
          onBlur={() => setSliderPaused(false)}
        >
          <div className="relative h-[500px] w-full overflow-hidden bg-[#10091A] xl:h-[560px]">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activeItem.src}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                {/* Ambient blurred backdrop prevents empty bars when aspect ratios differ */}
                <img
                  src={activeItem.src}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                />
                {/* Crisp primary slide preserving full framing without stretching */}
                <img
                  src={activeItem.src}
                  alt={activeItem.alt}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onClick={() => setLightboxIndex(currentDesktopIndex)}
                  className="relative z-10 h-full w-full cursor-pointer object-contain"
                />
              </motion.div>
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-[#10091A]/90 via-[#10091A]/45 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 px-10 pb-6 text-white xl:px-14">
              <div className="min-w-0">
                <p className="font-tamil font-display text-2xl font-bold text-white">
                  {activeItem.title}
                </p>
                <p className="mt-0.5 font-tamil text-sm text-slate-200">
                  {activeItem.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {/* Slide Indicator Dots */}
                <div
                  role="tablist"
                  aria-label={t('Homepage slide indicators', 'முகப்பு ஸ்லைடு குறிகள்')}
                  className="flex items-center gap-1.5 rounded-full border border-white/20 bg-[#10091A]/60 px-2.5 py-1.5 backdrop-blur-sm"
                >
                  {carouselItems.map((slide, idx) => {
                    const active = idx === currentDesktopIndex;
                    return (
                      <button
                        key={slide.src + idx}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => setDesktopSlide(idx)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          active
                            ? 'w-6 bg-[#D4AF65]'
                            : 'w-2 bg-white/45 hover:bg-white/80'
                        }`}
                      />
                    );
                  })}
                </div>

                <span className="font-mono text-xs font-semibold text-[#D4AF65] tabular-nums">
                  {String(currentDesktopIndex + 1).padStart(2, '0')} /{' '}
                  {String(carouselItems.length).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => setSliderPaused((prev) => !prev)}
                  aria-label={
                    sliderPaused
                      ? t('Resume slideshow', 'ஸ்லைடுஷோவைத் தொடரவும்')
                      : t('Pause slideshow', 'ஸ்லைடுஷோவை இடைநிறுத்தவும்')
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#10091A]/65 text-white backdrop-blur-sm transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
                >
                  {sliderPaused ? (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDesktopSlide(
                      (prev) =>
                        (prev - 1 + carouselItems.length) % carouselItems.length
                    )
                  }
                  aria-label={t('Previous slide', 'முந்தைய ஸ்லைடு')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#10091A]/65 text-white backdrop-blur-sm transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDesktopSlide((prev) => (prev + 1) % carouselItems.length)
                  }
                  aria-label={t('Next slide', 'அடுத்த ஸ்லைடு')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#10091A]/65 text-white backdrop-blur-sm transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Strip */}
      <div className="mt-4 w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            data-hero-cta
            type="button"
            onClick={() => navigateTo('services')}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#8B1E3F] px-6 py-2.5 font-tamil text-sm font-bold text-white shadow-sm shadow-[#8B1E3F]/25 transition-all duration-200 ease-editorial hover:bg-[#9B1C31] active:scale-[0.98] whitespace-nowrap dark:bg-[#D4AF65] dark:text-[#10091A] dark:hover:bg-[#c39d52]"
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
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#8B1E3F]/30 bg-white px-5 py-2.5 font-tamil text-sm font-semibold text-[#8B1E3F] shadow-xs transition-all duration-200 ease-editorial hover:border-[#8B1E3F] hover:bg-[#8B1E3F]/5 active:scale-[0.98] whitespace-nowrap dark:border-[#D4AF65]/40 dark:bg-[#1B102C] dark:text-[#D4AF65] dark:hover:border-[#D4AF65]"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10091A]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#D4AF65]/35 bg-[#10091A] shadow-2xl"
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
                  className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10091A]/85 text-white transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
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
                  className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#10091A]/85 text-white transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % slides.length)
                  }
                  aria-label="Next sanctuary photo"
                  className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#10091A]/85 text-white transition-colors hover:bg-[#D4AF65] hover:text-[#10091A]"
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
                <span className="text-xs font-medium text-[#D4AF65] tabular-nums">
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
