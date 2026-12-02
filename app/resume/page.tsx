import type { Metadata } from 'next';
import { content } from '@/content';
import { pageMetadata } from '@/lib/seo';
import { ResumeNav } from '@/components/resume/ResumeNav';
import { ResumeHero } from '@/components/resume/ResumeHero';
import { QuestLog } from '@/components/resume/QuestLog';
import { Inventory } from '@/components/resume/Inventory';
import { Builds } from '@/components/resume/Builds';
import { AiSection } from '@/components/resume/AiSection';
import { Education } from '@/components/resume/Education';
import { Media } from '@/components/resume/Media';
import { Cats } from '@/components/resume/Cats';
import { ContactBlock } from '@/components/resume/ContactBlock';
import { Footer } from '@/components/resume/Footer';

export const metadata: Metadata = pageMetadata({
  title: 'Résumé',
  path: '/resume',
  description: content.profile.pitch,
});

export default function ResumePage() {
  return (
    <div className="qv">
      <ResumeNav />
      <main id="main" tabIndex={-1} className="qv-inner">
        <ResumeHero
          profile={content.profile}
          contact={content.contact}
          features={content.features}
          cats={content.cats}
          roles={content.roles}
          skills={content.skills}
        />
        <QuestLog roles={content.roles} />
        <Inventory skills={content.skills} />
        <Builds projects={content.projects} />
        <AiSection ai={content.ai} />
        <Education education={content.education} achievements={content.achievements} />
        <Cats cats={content.cats} />
        <Media media={content.media} />
        <ContactBlock contact={content.contact} languages={content.profile.languages} />
      </main>
      <Footer />
    </div>
  );
}
