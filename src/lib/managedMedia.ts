import { HERO_SLIDES } from '../data/churchData';

export interface ManagedBannerSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  captionTa: string;
  subtitle?: string;
  subtitleTa?: string;
  category?: string;
  published: boolean;
  displayOrder: number;
}

export function getDefaultBannerSlides(): ManagedBannerSlide[] {
  return HERO_SLIDES.map((slide, idx) => ({
    id: slide.id || `banner-${idx + 1}`,
    src: slide.src,
    alt: slide.alt || slide.caption,
    caption: slide.caption,
    captionTa: slide.captionTa || slide.caption,
    subtitle: slide.subtitle || '',
    subtitleTa: slide.subtitleTa || slide.subtitle || '',
    category: 'Banner',
    published: true,
    displayOrder: idx,
  }));
}

export function parseManagedBanners(raw?: string): ManagedBannerSlide[] {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return getDefaultBannerSlides();
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getDefaultBannerSlides();
    return parsed
      .filter(
        (item): item is ManagedBannerSlide =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ManagedBannerSlide).id === 'string' &&
          typeof (item as ManagedBannerSlide).src === 'string' &&
          (item as ManagedBannerSlide).src.trim().length > 0
      )
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch {
    return getDefaultBannerSlides();
  }
}
