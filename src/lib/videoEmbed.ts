import type { VideoPlatform } from '../types/tv';

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
]);

const ALLOWED_FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.watch',
]);

export interface ParsedVideoUrl {
  valid: boolean;
  platform: VideoPlatform;
  originalUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  externalUrl: string;
}

export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_YOUTUBE_HOSTS.has(host)) return null;

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }

    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      return vParam;
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length >= 2 && ['embed', 'live', 'shorts', 'v'].includes(segments[0])) {
      const candidate = segments[1];
      return /^[a-zA-Z0-9_-]{6,20}$/.test(candidate) ? candidate : null;
    }

    return null;
  } catch {
    return null;
  }
}

export function isValidFacebookVideoUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return ALLOWED_FACEBOOK_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function parseVideoUrl(rawUrl: string, preferredPlatform?: VideoPlatform): ParsedVideoUrl | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    const safeCanonical = `https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}`;
    return {
      valid: true,
      platform: 'youtube',
      originalUrl: safeCanonical,
      embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0&modestbranding=1&autoplay=1`,
      thumbnailUrl: `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`,
      externalUrl: safeCanonical,
    };
  }

  if (isValidFacebookVideoUrl(trimmed)) {
    const parsed = new URL(trimmed);
    const safeHref = `https://${parsed.hostname.toLowerCase()}${parsed.pathname}${parsed.search}`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: safeHref,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(safeHref)}&show_text=false&autoplay=true`,
      thumbnailUrl: '',
      externalUrl: safeHref,
    };
  }

  if (preferredPlatform === 'facebook' && trimmed.startsWith('https://www.facebook.com')) {
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: trimmed,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(trimmed)}&show_text=false&autoplay=true`,
      thumbnailUrl: '',
      externalUrl: trimmed,
    };
  }

  return null;
}

export function getStaticEmbedUrl(rawUrl: string, platform: VideoPlatform): string | null {
  const parsed = parseVideoUrl(rawUrl, platform);
  if (!parsed) return null;
  if (parsed.platform === 'youtube') {
    return parsed.embedUrl.replace('&autoplay=1', '');
  }
  return parsed.embedUrl.replace('&autoplay=true', '');
}

export function isSafeHttpOrLocalUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildSafeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}
