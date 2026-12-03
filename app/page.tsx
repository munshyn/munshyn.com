import type { Metadata } from 'next';
import { content } from '@/content';
import { pageMetadata } from '@/lib/seo';
import { SkyBackdrop } from '@/components/ui/SkyBackdrop';
import { SiteNav } from '@/components/landing/SiteNav';
import { Hero } from '@/components/landing/Hero';
import { SectionBar } from '@/components/home/SectionBar';
import { Work } from '@/components/home/Work';
import { Projects } from '@/components/home/Projects';
import { About } from '@/components/home/About';
import { Beyond } from '@/components/home/Beyond';
import { Stack } from '@/components/home/Stack';
import { Contact } from '@/components/home/Contact';
import { Footer } from '@/components/home/Footer';
import { GrassDivider } from '@/components/home/GrassDivider';

export const metadata: Metadata = pageMetadata({
  path: '/',
  description: `${content.profile.headline} ${content.profile.pitch}`,
});

export default function Home() {
  return (
    <div className="home">
      <SiteNav content={content} />
      <main id="main" tabIndex={-1}>
        <SkyBackdrop className="landing-sky" life>
          <Hero content={content} />
        </SkyBackdrop>
        <SectionBar name={content.profile.name} />
        <Work stories={content.stories} />
        <GrassDivider />
        <Projects projects={content.projects} />
        <GrassDivider />
        <About profile={content.profile} now={content.now} />
        <GrassDivider />
        <Beyond cats={content.cats} media={content.media} photography={content.profile.photography} />
        <GrassDivider />
        <Stack skills={content.skills} />
        <GrassDivider />
        <Contact contact={content.contact} cats={content.cats} />
      </main>
      <Footer />
    </div>
  );
}
