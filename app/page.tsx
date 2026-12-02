import type { Metadata } from 'next';
import { content } from '@/content';
import { pageMetadata } from '@/lib/seo';
import { SkyBackdrop } from '@/components/ui/SkyBackdrop';
import { SiteNav } from '@/components/landing/SiteNav';
import { Hero } from '@/components/landing/Hero';

export const metadata: Metadata = pageMetadata({
  path: '/',
  description: content.profile.pitch,
});

export default function Home() {
  return (
    <SkyBackdrop className="landing-sky" life>
      <SiteNav content={content} />
      <main id="main" tabIndex={-1}>
        <Hero content={content} />
      </main>
    </SkyBackdrop>
  );
}
