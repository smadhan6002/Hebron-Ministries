import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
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

export function Hero({ onOpenVisitModal }: HeroProps) {
  const { lang, t } = useLanguage();
  const { navigateTo } = useNavigation();
  const { theme } = useTheme();
  const { photos: slides } = useChurchContent();
  const [activeSlide, setActiveSlide] = useState(0);
  const [desktopSlide, setDesktopSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [carouselCardWidth, setCarouselCardWidth] = useState(() => {
    if (typeof window === 'undefined') return 1180;
    if (window.innerWidth < 640) return 480;
    if (window.innerWidth < 1024) return 860;
    if (window.innerWidth < 1280) return 1040;
    return 1180;
  });

  const heroIdentityRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (window.innerWidth < 640) setCarouselCardWidth(480);
      else if (window.innerWidth < 1024) setCarouselCardWidth(860);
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

  useEffect(() => {
    if (slides.length <= 1 || lightboxIndex !== null) return;
    const timer = window.setInterval(() => {
      setDesktopSlide((prev) => (prev + 1) % slides.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [slides.length, lightboxIndex]);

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

    const bannerCtx = gsap.context(() => {
      if (!bannerRef.current) return;
      gsap.fromTo(
        bannerRef.current,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bannerRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, bannerRef);

    return () => {
      heroCtx.revert();
      bannerCtx.revert();
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroIdentityRef}
      className="overflow-hidden bg-[#FFFFFF] pt-0 pb-8 transition-colors duration-200 sm:pb-10 dark:bg-[#0B1E47]"
    >
      <h1 className="sr-only">{CHURCH_INFO.name}</h1>

      {/* Mobile View (< 1024px): Unchanged 3D Cylindrical Circular Carousel */}
      <div className="relative h-[310px] w-full text-[#0B1E47] sm:h-[430px] lg:hidden dark:text-[#F8FAFC]">
        <CircularCarousel
          items={carouselItems}
          preset="cylinder"
          intro="rise"
          cardWidth={carouselCardWidth}
          aspectRatio={carouselCardWidth <= 500 ? 1.65 : 1.85}
          gap={10}
          tilt={-2.5}
          perspective={1750}
          speed={12}
          autoplay="drift"
          draggable
          pauseOnHover
          focusOnClick
          parallax={0.28}
          depthFade={0.42}
          fadeColor={theme === 'dark' ? '#0B1E47' : '#FFFFFF'}
          innerShade={theme === 'dark' ? 0.55 : 0.75}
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

      {/* Laptop / Desktop View (>= 1024px): Full-Width Rectangle 2.5s Auto-Slideshow */}
      {carouselItems.length > 0 && (
        <div className="hidden lg:block">
          <div className="relative h-[500px] w-full overflow-hidden bg-[#0B1E47] xl:h-[560px]">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.img
                key={carouselItems[desktopSlide % carouselItems.length].src}
                src={carouselItems[desktopSlide % carouselItems.length].src}
                alt={carouselItems[desktopSlide % carouselItems.length].alt}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setLightboxIndex(desktopSlide % carouselItems.length)}
                className="absolute inset-0 h-full w-full cursor-pointer object-cover"
              />
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#061129]/85 via-[#061129]/40 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-10 pb-6 text-white xl:px-14">
              <div>
                <p className="font-tamil font-display text-2xl font-bold text-white">
                  {carouselItems[desktopSlide % carouselItems.length].title}
                </p>
                <p className="mt-0.5 font-tamil text-sm text-slate-200">
                  {carouselItems[desktopSlide % carouselItems.length].subtitle}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[#F4B41A] tabular-nums">
                  {String((desktopSlide % carouselItems.length) + 1).padStart(2, '0')} /{' '}
                  {String(carouselItems.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDesktopSlide(
                      (prev) => (prev - 1 + carouselItems.length) % carouselItems.length
                    )
                  }
                  aria-label="Previous slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#0B1E47]/65 text-white backdrop-blur-sm transition-colors hover:bg-[#F4B41A] hover:text-[#0B1E47]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDesktopSlide((prev) => (prev + 1) % carouselItems.length)
                  }
                  aria-label="Next slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#0B1E47]/65 text-white backdrop-blur-sm transition-colors hover:bg-[#F4B41A] hover:text-[#0B1E47]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aligned Action Strip */}
      <div className="mt-2.5 w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            data-hero-cta
            type="button"
            onClick={() => navigateTo('services')}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#F4B41A] px-6 py-2.5 font-tamil text-sm font-bold text-[#0B1E47] shadow-sm shadow-amber-500/25 transition-all duration-200 ease-editorial hover:bg-[#E0A10C] active:scale-[0.98] whitespace-nowrap"
          >
            {t('Join Our Worship', 'ஆராதனையில் இணையுங்கள்')}
          </button>
          <button
            data-hero-cta
            type="button"
            onClick={() => navigateTo('contact')}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#1B5CE6] px-5 py-2.5 font-tamil text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-200 ease-editorial hover:bg-[#164CC2] active:scale-[0.98] whitespace-nowrap"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#06112B]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#F4B41A]/35 bg-[#0B1E47] shadow-2xl"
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
                  className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0B1E47]/85 text-white transition-colors hover:bg-[#F4B41A] hover:text-[#0B1E47]"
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
                  className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B1E47]/85 text-white transition-colors hover:bg-[#F4B41A] hover:text-[#0B1E47]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % slides.length)
                  }
                  aria-label="Next sanctuary photo"
                  className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B1E47]/85 text-white transition-colors hover:bg-[#F4B41A] hover:text-[#0B1E47]"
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
                  <p className="font-tamil text-xs text-slate-400">
                    {lang === 'ta'
                      ? slides[lightboxIndex].subtitleTa
                      : slides[lightboxIndex].subtitle}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-400 tabular-nums">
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
