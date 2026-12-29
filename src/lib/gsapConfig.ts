import gsap from 'gsap';

let refreshTimer: number | undefined;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lightweight no-thrash notification prompting active IntersectionObserver reveal
 * wrappers to re-check visible viewport entries after route switches or filter changes.
 */
export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent('hebron:reveal-recheck'));
    });
  }, 60);
}

export function ensureGsapRegistered() {
  // Retained for backward compatibility with Hero banner entrance animations.
}

export const MOTION_DEFAULTS = {
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  duration: 0.56,
  stagger: 0.055,
  start: 'top 90%',
} as const;

export { gsap };
