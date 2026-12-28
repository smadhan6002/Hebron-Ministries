import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { prefersReducedMotion, refreshScrollTriggers } from '../lib/gsapConfig';

export type PageId =
  | 'home'
  | 'about'
  | 'branches'
  | 'services'
  | 'sermons'
  | 'songs'
  | 'ministries'
  | 'publications'
  | 'membership'
  | 'testimonies'
  | 'prayer-request'
  | 'offering'
  | 'contact'
  | 'admin';

const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  about: '/about',
  branches: '/branches',
  services: '/services',
  sermons: '/sermons',
  songs: '/songs',
  ministries: '/ministries',
  publications: '/publications',
  membership: '/membership',
  testimonies: '/testimonies',
  'prayer-request': '/prayer-request',
  offering: '/offering',
  contact: '/contact',
  admin: '/admin',
};

const SLUG_TO_PAGE: Record<string, PageId> = {
  home: 'home',
  about: 'about',
  'about-us': 'about',
  branches: 'branches',
  'branch-churches': 'branches',
  services: 'services',
  sermons: 'sermons',
  songs: 'songs',
  ministries: 'ministries',
  'prayer-helpline': 'ministries',
  publications: 'publications',
  books: 'publications',
  membership: 'membership',
  register: 'membership',
  testimonies: 'testimonies',
  'prayer-request': 'prayer-request',
  offering: 'offering',
  offerings: 'offering',
  give: 'offering',
  contact: 'contact',
  'contact-us': 'contact',
  connect: 'contact',
  'motto-banner': 'home',
  'promise-word': 'home',
  bishop: 'home',
  admin: 'admin',
  'admin-login': 'admin',
  'admin/login': 'admin',
  'admin/dashboard': 'admin',
};

function resolvePageFromLocation(): PageId {
  if (typeof window === 'undefined') return 'home';
  const rawHash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (rawHash && SLUG_TO_PAGE[rawHash]) {
    return SLUG_TO_PAGE[rawHash];
  }
  const cleanPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (cleanPath && SLUG_TO_PAGE[cleanPath]) {
    return SLUG_TO_PAGE[cleanPath];
  }
  return 'home';
}

export interface NavigateOptions {
  mediaId?: string;
  autoplay?: boolean;
}

interface NavigationContextValue {
  currentPage: PageId;
  selectedMediaId: string | null;
  autoplayMedia: boolean;
  clearAutoplayMedia: () => void;
  navigateTo: (page: PageId | string, options?: NavigateOptions) => void;
}

const NavigationContext = createContext<NavigationContextValue | undefined>(undefined);

function scrollToSectionElement(elementId: string) {
  window.setTimeout(() => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, 90);
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>(resolvePageFromLocation);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [autoplayMedia, setAutoplayMedia] = useState(false);

  const clearAutoplayMedia = useCallback(() => {
    setAutoplayMedia(false);
  }, []);

  useEffect(() => {
    const initialHash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (
      initialHash === 'branches' ||
      initialHash === 'motto-banner' ||
      initialHash === 'promise-word' ||
      initialHash === 'bishop'
    ) {
      scrollToSectionElement(initialHash);
    } else if (initialHash === 'prayer-helpline') {
      scrollToSectionElement('prayer-request');
    }

    const syncFromLocation = () => {
      const rawHash = window.location.hash.replace(/^#/, '').toLowerCase();
      const next = resolvePageFromLocation();
      setCurrentPage(next);
      setSelectedMediaId(null);
      setAutoplayMedia(false);

      if (
        rawHash === 'branches' ||
        rawHash === 'motto-banner' ||
        rawHash === 'promise-word' ||
        rawHash === 'bishop'
      ) {
        scrollToSectionElement(rawHash);
      } else if (rawHash === 'prayer-helpline') {
        scrollToSectionElement('prayer-request');
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      window.setTimeout(() => refreshScrollTriggers(), 80);
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const navigateTo = useCallback((target: PageId | string, options?: NavigateOptions) => {
    const clean = target.replace(/^#/, '').replace(/^\/+|\/+$/g, '').toLowerCase();
    const resolved = SLUG_TO_PAGE[clean] ?? 'home';

    setSelectedMediaId(options?.mediaId ?? null);
    setAutoplayMedia(Boolean(options?.autoplay));
    setCurrentPage(resolved);

    const nextUrl =
      clean === 'motto-banner' || clean === 'promise-word' || clean === 'bishop'
        ? `/#${clean}`
        : clean === 'prayer-helpline'
          ? `/ministries#prayer-request`
          : clean === 'admin-login' || clean === 'admin/login'
            ? '/admin/login'
            : PAGE_PATHS[resolved];

    const currentUrl = `${window.location.pathname}${window.location.hash}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }

    if (clean === 'motto-banner' || clean === 'promise-word' || clean === 'bishop') {
      scrollToSectionElement(clean);
    } else if (clean === 'prayer-helpline') {
      scrollToSectionElement('prayer-request');
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }

    window.setTimeout(() => refreshScrollTriggers(), 230);
    window.setTimeout(() => refreshScrollTriggers(), 450);
  }, []);

  return (
    <NavigationContext.Provider
      value={{
        currentPage,
        selectedMediaId,
        autoplayMedia,
        clearAutoplayMedia,
        navigateTo,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
