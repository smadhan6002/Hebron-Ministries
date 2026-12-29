import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/gsapConfig';

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.94) {
            const cb = observedCallbacks.get(entry.target);
            if (cb) {
              cb();
              observedCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
            }
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -28px 0px',
      }
    );
  }
  return sharedObserver;
}

function isInOrAboveViewport(el: HTMLElement): boolean {
  if (typeof window === 'undefined') return true;
  const rect = el.getBoundingClientRect();
  return rect.top <= window.innerHeight * 0.95;
}

function useIntersectionReveal(depsKey?: string) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealState, setRevealState] = useState<'initial' | 'pending' | 'visible'>('initial');

  const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? useLayoutEffect : useEffect;

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setRevealState('visible');
      return;
    }

    if (isInOrAboveViewport(el)) {
      setRevealState('visible');
      return;
    }

    setRevealState('pending');

    const observer = getSharedObserver();
    if (!observer) {
      setRevealState('visible');
      return;
    }

    const revealNow = () => {
      setRevealState('visible');
    };

    observedCallbacks.set(el, revealNow);
    observer.observe(el);

    const handleRecheck = () => {
      if (isInOrAboveViewport(el)) {
        observedCallbacks.delete(el);
        observer.unobserve(el);
        revealNow();
      }
    };

    window.addEventListener('hebron:reveal-recheck', handleRecheck);

    // Safety fallback so content never remains hidden if navigation/layout changes skip observer
    const fallbackTimer = window.setTimeout(() => {
      if (isInOrAboveViewport(el)) {
        observedCallbacks.delete(el);
        observer.unobserve(el);
        revealNow();
      }
    }, 1200);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('hebron:reveal-recheck', handleRecheck);
      observedCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, [depsKey]);

  return { ref, revealState };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  scaleFrom?: number;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: RevealProps) {
  const { ref, revealState } = useIntersectionReveal();
  const cappedDelayMs = Math.min(Math.round(delay * 1000), 180);

  return (
    <div
      ref={ref}
      data-reveal={revealState}
      style={
        cappedDelayMs > 0 && revealState === 'visible'
          ? { transitionDelay: `${cappedDelayMs}ms` }
          : undefined
      }
      className={`scroll-reveal ${className}`}
    >
      {children}
    </div>
  );
}

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  yOffset?: number;
  depsKey?: string;
}

export function StaggerGrid({
  children,
  className = '',
  depsKey,
}: StaggerGridProps) {
  const { ref, revealState } = useIntersectionReveal(depsKey);

  return (
    <div
      ref={ref}
      data-reveal={revealState}
      className={`scroll-stagger-grid ${className}`}
    >
      {children}
    </div>
  );
}

interface RevealMediaProps {
  children: ReactNode;
  className?: string;
  parallax?: boolean;
}

export function RevealMedia({
  children,
  className = '',
}: RevealMediaProps) {
  const { ref, revealState } = useIntersectionReveal();

  return (
    <div
      ref={ref}
      data-reveal={revealState}
      className={`scroll-reveal-media ${className}`}
    >
      {children}
    </div>
  );
}

export function GoldRule({ className = '' }: { className?: string }) {
  const { ref, revealState } = useIntersectionReveal();

  return (
    <div
      ref={ref}
      data-reveal={revealState}
      aria-hidden="true"
      className={`scroll-gold-rule h-[3px] w-14 rounded-full bg-gradient-to-r from-[#B47D00] via-[#F4B41A] to-[#FCD34D] ${className}`}
    />
  );
}
