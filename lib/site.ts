export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Nav label: the site host without protocol or www; a localhost fallback uses the short name. */
export function siteLabel(url: string, shortName: string): string {
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    // fall through to the fallback
  }
  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
    return `${shortName.toLowerCase()}.dev`;
  }
  return host;
}
