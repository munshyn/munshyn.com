import { content } from '@/content';
import { SkyBackdrop } from '@/components/ui/SkyBackdrop';
import { SiteNav } from '@/components/landing/SiteNav';
import { Hero } from '@/components/landing/Hero';

export default function Home() {
  return (
    <SkyBackdrop className="landing-sky">
      <SiteNav content={content} />
      <main id="main">
        <Hero content={content} />
      </main>
    </SkyBackdrop>
  );
}
