export interface FeaturedBranchChurch {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  fullAddress?: string;
  street?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  country?: string;
  phone?: string;
  email?: string;
  pastorName?: string;
  serviceTiming?: string;
  googleMapsUrl?: string;
  additionalInfo?: string;
  updatedAt?: string;
}

export const DEFAULT_FELLOWSHIP_CHURCHES: FeaturedBranchChurch[] = [
  {
    id: 'branch-kooduvelichavadi',
    name: 'Kooduvelichavadi',
    imageUrl: '/assets/aistudio/branch_church_building.jpg',
    imageAlt: 'Hebron Church Kooduvelichavadi building exterior',
    fullAddress: 'Hebron Church (எபிரோன் தேவாலயம்), Kooduvelichavadi',
    city: 'Kooduvelichavadi',
    state: 'Tamil Nadu',
    country: 'India',
  },
];

export function parseFellowshipChurches(raw?: string): FeaturedBranchChurch[] {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return DEFAULT_FELLOWSHIP_CHURCHES;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_FELLOWSHIP_CHURCHES;
    return parsed.filter(
      (item): item is FeaturedBranchChurch =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as FeaturedBranchChurch).id === 'string' &&
        typeof (item as FeaturedBranchChurch).name === 'string' &&
        (item as FeaturedBranchChurch).name.trim().length > 0
    );
  } catch {
    return DEFAULT_FELLOWSHIP_CHURCHES;
  }
}

export function formatFullBranchAddress(church: FeaturedBranchChurch): string {
  const full = church.fullAddress?.trim();
  if (full) return full;

  const lineParts = [
    church.street?.trim(),
    church.city?.trim(),
    church.district?.trim(),
    church.state?.trim(),
    church.pincode?.trim(),
    church.country?.trim(),
  ].filter(Boolean);

  return lineParts.join(', ');
}

export function formatBranchCityBadge(church: FeaturedBranchChurch): string {
  const city = church.city?.trim();
  const state = church.state?.trim();
  if (city && state && !city.toLowerCase().includes(state.toLowerCase())) {
    return `${city}, ${state}`;
  }
  return city || state || '';
}

export function isSafeHttpUrl(raw?: string): boolean {
  const value = raw?.trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
