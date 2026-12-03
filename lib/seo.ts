import type { Metadata } from 'next'

export const SITE_NAME = 'Munshyn'
export const SITE_TITLE = 'Munshyn, Software developer'
/** What the link-preview picture shows (app/opengraph-image). */
export const OG_ALT = 'Husny Musharraf, Software Developer, above a block-built cat yard at dusk'

// The file-based app/opengraph-image is dropped when a page sets its own openGraph, so point at it.
const OG_IMAGES = [{ url: '/opengraph-image', width: 1200, height: 630, alt: OG_ALT }]

/**
 * Complete per-page metadata. Next shallow-merges metadata, so an openGraph or
 * twitter object in a page replaces the layout's wholesale: always emit it all.
 * `title` omitted means the site title (landing).
 */
export function pageMetadata({
  title,
  path,
  description,
}: {
  title?: string
  path: string
  description: string
}): Metadata {
  const full = title ? `${title}, ${SITE_NAME}` : SITE_TITLE
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: SITE_NAME, type: 'website', images: OG_IMAGES },
    twitter: { card: 'summary_large_image', title: full, description, images: OG_IMAGES },
  }
}
