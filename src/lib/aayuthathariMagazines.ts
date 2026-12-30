export interface AayuthathariMagazineItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  createdAt?: string;
}

export const DEFAULT_AAYUTHATHARI_MAGAZINES: AayuthathariMagazineItem[] = [
  {
    id: 'mag-default-cover',
    title: 'Aayuthathari – Vol. 01 Issue 01',
    description: 'Hebron Castle Church Monthly Magazine',
    imageUrl: '/images/aayuthathari-magazine-cover.jpg',
  },
];

export function parseAayuthathariMagazines(raw?: string): AayuthathariMagazineItem[] {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return DEFAULT_AAYUTHATHARI_MAGAZINES;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_AAYUTHATHARI_MAGAZINES;
    return parsed.filter(
      (item): item is AayuthathariMagazineItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as AayuthathariMagazineItem).id === 'string' &&
        typeof (item as AayuthathariMagazineItem).imageUrl === 'string' &&
        (item as AayuthathariMagazineItem).imageUrl.trim().length > 0
    );
  } catch {
    return DEFAULT_AAYUTHATHARI_MAGAZINES;
  }
}
