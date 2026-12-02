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
    <div className="home">
      <SiteNav content={content} />
      <main id="main" tabIndex={-1}>
        <SkyBackdrop className="landing-sky" life>
          <Hero content={content} />
        </SkyBackdrop>
        {/* Task 7 inserts SectionBar and the sections here */}
      </main>
    </div>
  );
}
