import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { content } from '@/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [{ url: `${SITE_URL}/` }, { url: `${SITE_URL}/resume` }]
  // /play redirects home while the town is closed, so only list it once it opens
  return content.features.play ? [...pages, { url: `${SITE_URL}/play` }] : pages
}
