const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'music.youtube.com',
]);

export function parseYouTubeLink(
  rawUrl: string
): { youtubeId: string; normalizedUrl: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(hostname)) {
    return null;
  }

  let candidateId = '';
  if (hostname === 'youtu.be') {
    candidateId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
  } else {
    const vParam = parsed.searchParams.get('v');
    if (vParam) {
      candidateId = vParam;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        candidateId = segments[1] ?? '';
      }
    }
  }

  if (!/^[A-Za-z0-9_-]{11}$/.test(candidateId)) {
    return null;
  }

  return {
    youtubeId: candidateId,
    normalizedUrl: `https://www.youtube.com/watch?v=${candidateId}`,
  };
}

export function isValidSafeImageSrc(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return false;
  if (/[\u0000-\u001F\s]/.test(trimmed)) return false;

  if (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..') && !trimmed.includes('\\');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
