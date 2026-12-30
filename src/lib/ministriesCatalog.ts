import { MINISTRIES, type MinistryItem } from '../data/churchData';

export type MinistryLinkType =
  | 'YouTube Playlist'
  | 'YouTube Video'
  | 'Instagram'
  | 'Website'
  | 'Other';

export interface MinistryExternalLink {
  id: string;
  title: string;
  url: string;
  linkType: MinistryLinkType;
  buttonText: string;
}

export type MinistryFrequency = 'Daily' | 'Weekly' | 'Monthly' | 'Custom';

export interface ManagedMinistryRecord extends MinistryItem {
  shortDescription?: string;
  coverImage?: string;
  dayOfWeek?: string;
  frequency?: MinistryFrequency;
  startTime?: string;
  endTime?: string;
  venue?: string;
  links?: MinistryExternalLink[];
  published: boolean;
  displayOrder: number;
}

export function isValidMinistryUrl(raw?: string): boolean {
  const value = raw?.trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getDefaultManagedMinistries(): ManagedMinistryRecord[] {
  return MINISTRIES.map((item, idx) => {
    const links: MinistryExternalLink[] = [];
    if (item.youtubePlaylistUrl) {
      links.push({
        id: `${item.id}-yt`,
        title: `${item.name} Playlist`,
        url: item.youtubePlaylistUrl,
        linkType: 'YouTube Playlist',
        buttonText: 'YouTube',
      });
    }
    if (item.instagramUrl) {
      links.push({
        id: `${item.id}-ig`,
        title: `${item.name} Instagram`,
        url: item.instagramUrl,
        linkType: 'Instagram',
        buttonText: 'Instagram',
      });
    }
    return {
      ...item,
      links,
      published: true,
      displayOrder: idx,
    };
  });
}

export function parseMinistriesCatalog(raw?: string): ManagedMinistryRecord[] {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return getDefaultManagedMinistries();
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getDefaultManagedMinistries();
    return parsed
      .filter(
        (item): item is ManagedMinistryRecord =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ManagedMinistryRecord).id === 'string' &&
          typeof (item as ManagedMinistryRecord).name === 'string' &&
          (item as ManagedMinistryRecord).name.trim().length > 0
      )
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch {
    return getDefaultManagedMinistries();
  }
}
