import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { prefersReducedMotion } from '../lib/gsapConfig';

export interface CoverflowSlideItem {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  objectPosition: string;
}

interface DesktopCoverflowBannerProps {
  items: CoverflowSlideItem[];
  lightboxOpen: boolean;
  onOpenLightbox: (index: number) => void;
  tablistLabel: string;
  playLabel: string;
  pauseLabel: string;
  prevLabel: string;
  nextLabel: string;
}

const AUTOPLAY_INTERVAL_MS = 5000;

function getSignedOffset(index: number, active: number, count: number): number {
  let diff = index - active;
  const half = count / 2;
  if (diff > half) diff -= count;
  if (diff < -half) diff += count;
  return diff;
}

export function DesktopCoverflowBanner({
  items,
  lightboxOpen,
  onOpenLightbox,
  tablistLabel,
  playLabel,
  pauseLabel,
  prevLabel,
  nextLabel,
}: DesktopCoverflowBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  const count = items.length;
  const activeIndex = count > 0 ? currentIndex % count : 0;
  const isPaused = manualPaused || hoverPaused || !tabVisible || lightboxOpen;
  const reduced = typeof window !== 'undefined' && prefersReducedMotion();

  const goTo = useCallback(
    (nextRaw: number) => {
      if (count <= 1) return;
      setCurrentIndex(((nextRaw % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (isPaused || count <= 1 || reduced) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, count, reduced]);

  if (count === 0) return null;

  const activeItem = items[activeIndex];

  return (
    <div
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      style={{ backgroundColor: 'var(--hebron-slider-bg, #10234F)' }}
      className="relative w-full overflow-hidden py-6 transition-colors duration-300 select-none xl:py-8"
    >
      {/* Subtle ambient vignette preserving custom slider background colour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/15"
      />

      {/* 3D Perspective Stage */}
      <div
        className="relative mx-auto flex h-[430px] w-full max-w-[1680px] items-center justify-center px-4 xl:h-[490px]"
        style={{ perspective: '1400px' }}
      >
        {items.map((item, idx) => {
          const offset = count === 1 ? 0 : getSignedOffset(idx, activeIndex, count);
          const isCenter = offset === 0;
          const isLeft = offset === -1 || (count === 2 && offset === 1 && idx < activeIndex);
          const isRight = offset === 1 && !isLeft;
          const isVisibleSide = isLeft || isRight;

          let transform = 'translate3d(0, 0, -240px) scale(0.65)';
          let opacity = 0;
          let zIndex = 5;

          if (isCenter) {
            transform = 'translate3d(0, 0, 0) rotateY(0deg) scale(1)';
            opacity = 1;
            zIndex = 30;
          } else if (isLeft) {
            transform = 'translate3d(-62%, 0, -140px) rotateY(22deg) scale(0.8)';
            opacity = 0.72;
            zIndex = 20;
          } else if (isRight) {
            transform = 'translate3d(62%, 0, -140px) rotateY(-22deg) scale(0.8)';
            opacity = 0.72;
            zIndex = 20;
          }

          return (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              onClick={() => {
                if (isCenter) {
                  onOpenLightbox(idx);
                } else {
                  goTo(idx);
                }
              }}
              aria-label={isCenter ? item.title || item.alt : `Show slide ${idx + 1}: ${item.title || item.alt}`}
              aria-hidden={!isCenter && !isVisibleSide}
              tabIndex={isCenter || isVisibleSide ? 0 : -1}
              style={{
                transform,
                opacity,
                zIndex,
                transition: reduced
                  ? 'none'
                  : 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform, opacity',
              }}
              className={`absolute aspect-[16/9] h-full max-h-[420px] w-[70%] max-w-[920px] overflow-hidden rounded-3xl border shadow-2xl xl:max-h-[470px] ${
                isCenter
                  ? 'cursor-zoom-in border-[#E5B52E]/60 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.65)]'
                  : isVisibleSide
                    ? 'cursor-pointer border-white/20 hover:opacity-90'
                    : 'pointer-events-none border-transparent'
              }`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading={isCenter || isVisibleSide ? 'eager' : 'lazy'}
                decoding="async"
                style={{ objectPosition: item.objectPosition }}
                className="h-full w-full object-cover"
              />

              {/* Subtle bottom scrim on center slide for readable caption */}
              {isCenter && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#081636]/92 via-[#081636]/45 to-transparent"
                />
              )}

              {isCenter && (item.title || item.subtitle) && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-left text-white">
                  {item.title && (
                    <p className="font-tamil font-display text-xl font-bold leading-snug text-white drop-shadow-xs xl:text-2xl">
                      {item.title}
                    </p>
                  )}
                  {item.subtitle && (
                    <p className="mt-1 font-tamil text-sm text-slate-200">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              )}
            </button>
          );
        })}

        {/* Navigation Arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label={prevLabel}
              className="absolute left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#081636]/75 text-white shadow-lg backdrop-blur-xs transition-colors hover:border-[#E5B52E] hover:bg-[#E5B52E] hover:text-[#10234F] xl:left-8"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label={nextLabel}
              className="absolute right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#081636]/75 text-white shadow-lg backdrop-blur-xs transition-colors hover:border-[#E5B52E] hover:bg-[#E5B52E] hover:text-[#10234F] xl:right-8"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Pagination Indicators + Play/Pause */}
      {count > 1 && (
        <div className="relative z-40 mt-5 flex items-center justify-center gap-3">
          <div role="tablist" aria-label={tablistLabel} className="flex items-center gap-2">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Slide ${idx + 1}: ${item.title || item.alt}`}
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    selected
                      ? 'w-7 bg-[#E5B52E]'
                      : 'w-2 bg-slate-400/60 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setManualPaused((prev) => !prev)}
            aria-label={manualPaused ? playLabel : pauseLabel}
            style={{ color: 'var(--hebron-slider-text, #FFFFFF)' }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 bg-black/15 transition-colors hover:border-[#E5B52E] hover:text-[#E5B52E]"
          >
            {manualPaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <span
            style={{ color: 'var(--hebron-slider-text, #FFFFFF)' }}
            className="font-mono text-xs font-semibold tabular-nums opacity-85"
          >
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>
      )}

      {/* Keep reference to active item for screen readers */}
      <span className="sr-only">{activeItem.title}</span>
    </div>
  );
}
