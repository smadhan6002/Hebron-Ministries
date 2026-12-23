import { useEffect, useRef, type ReactNode } from 'react';
import {
  ensureGsapRegistered,
  gsap,
  MOTION_DEFAULTS,
  prefersReducedMotion,
} from '../lib/gsapConfig';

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
  yOffset = 22,
  scaleFrom = 0.985,
}: RevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const isMobile = context.conditions?.isMobile;
          const travel = isMobile ? Math.min(yOffset, 12) : yOffset;

          gsap.fromTo(
            el,
            { opacity: 0, y: travel, scale: isMobile ? 1 : scaleFrom },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: MOTION_DEFAULTS.duration,
              delay,
              ease: MOTION_DEFAULTS.ease,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: MOTION_DEFAULTS.start,
                once: true,
              },
            }
          );
        }
      );
    }, containerRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [delay, yOffset, scaleFrom]);

  return (
    <div ref={containerRef} className={className}>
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
  stagger = MOTION_DEFAULTS.stagger,
  yOffset = 24,
  depsKey,
}: StaggerGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;

    const items = Array.from(grid.children) as HTMLElement[];
    if (items.length === 0) return;

    ensureGsapRegistered();

    const isFilterUpdate = hasMountedRef.current && depsKey !== undefined;
    hasMountedRef.current = true;

    const ctx = gsap.context(() => {
      if (isFilterUpdate) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 12, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
        return;
      }

      gsap.fromTo(
        items,
        { opacity: 0, y: yOffset, scale: 0.975 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: MOTION_DEFAULTS.duration,
          stagger,
          ease: MOTION_DEFAULTS.ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: MOTION_DEFAULTS.start,
            once: true,
          },
        }
      );
    }, gridRef);

    return () => {
      ctx.revert();
    };
  }, [stagger, yOffset, depsKey]);

  return (
    <div ref={gridRef} className={className}>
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
  parallax = false,
}: RevealMediaProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0.75,
          scale: 1.05,
          clipPath: 'inset(5% 0% 0% 0%)',
        },
        {
          opacity: 1,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );

      if (parallax) {
        mm.add('(min-width: 1024px)', () => {
          gsap.fromTo(
            el,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.4,
              },
            }
          );
        });
      }
    }, wrapperRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [parallax]);

  return (
    <div ref={wrapperRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

export function GoldRule({ className = '' }: { className?: string }) {
  const ruleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ruleRef.current;
    if (!el || prefersReducedMotion()) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.7,
          ease: 'power3.out',
          transformOrigin: 'left center',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, ruleRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ruleRef}
      aria-hidden="true"
      className={`h-[3px] w-14 rounded-full bg-gradient-to-r from-[#B47D00] via-[#F4B41A] to-[#FCD34D] ${className}`}
    />
  );
}
