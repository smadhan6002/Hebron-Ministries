export interface HomeFeaturedContent {
  id: string;
  title: string;
  description: string;
  timing: string;
  imageUrl?: string;
  published: boolean;
  updatedAt?: string;
}

export function parseHomeFeaturedContent(raw?: string): HomeFeaturedContent | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const item = parsed as Partial<HomeFeaturedContent>;
    if (typeof item.title !== 'string' && typeof item.description !== 'string' && !item.imageUrl) {
      return null;
    }
    return {
      id: typeof item.id === 'string' && item.id.trim() ? item.id : 'home-featured-1',
      title: typeof item.title === 'string' ? item.title : '',
      description: typeof item.description === 'string' ? item.description : '',
      timing: typeof item.timing === 'string' ? item.timing : '',
      ...(typeof item.imageUrl === 'string' && item.imageUrl.trim()
        ? { imageUrl: item.imageUrl.trim() }
        : {}),
      published: Boolean(item.published),
      ...(typeof item.updatedAt === 'string' ? { updatedAt: item.updatedAt } : {}),
    };
  } catch {
    return null;
  }
}
