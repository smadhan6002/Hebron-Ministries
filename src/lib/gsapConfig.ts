import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window === 'undefined') return;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });
    registered = true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let refreshTimer: number | undefined;

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  ensureGsapRegistered();
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, 80);
}

export const MOTION_DEFAULTS = {
  ease: 'power3.out',
  duration: 0.65,
  stagger: 0.075,
  start: 'top 88%',
} as const;

export { gsap, ScrollTrigger };
