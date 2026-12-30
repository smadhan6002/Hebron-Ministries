export interface ManagedTestimonialRecord {
  id: string;
  authorName: string;
  location: string;
  quote: string;
  imageUrl?: string;
  published: boolean;
  displayOrder: number;
}

export const DEFAULT_TESTIMONIALS: ManagedTestimonialRecord[] = [
  {
    id: 'slot-1',
    authorName: 'Congregation Testimony 01',
    location: 'Chennai Sanctuary',
    quote:
      '“Declare His marvellous works among all the peoples.” — Published praise reports from our church family will appear here.',
    published: true,
    displayOrder: 0,
  },
  {
    id: 'slot-2',
    authorName: 'Congregation Testimony 02',
    location: 'Hebron Ministries',
    quote:
      '“The Lord is my strength and my shield; my heart trusted in Him, and I am helped.” — Updated through Admin.',
    published: true,
    displayOrder: 1,
  },
  {
    id: 'slot-3',
    authorName: 'Congregation Testimony 03',
    location: 'Fellowship Praise',
    quote:
      '“I will give thanks to the Lord with my whole heart; I will recount all of Your wonderful deeds.”',
    published: true,
    displayOrder: 2,
  },
];

export function parseTestimonialsCatalog(raw?: string): ManagedTestimonialRecord[] {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return DEFAULT_TESTIMONIALS;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TESTIMONIALS;
    return parsed
      .filter(
        (item): item is ManagedTestimonialRecord =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ManagedTestimonialRecord).id === 'string' &&
          typeof (item as ManagedTestimonialRecord).authorName === 'string' &&
          typeof (item as ManagedTestimonialRecord).quote === 'string'
      )
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}
