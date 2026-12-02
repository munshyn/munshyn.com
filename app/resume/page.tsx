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
import { GrassDivider } from '@/components/resume/GrassDivider';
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
        <GrassDivider />
        <QuestLog roles={content.roles} />
        <GrassDivider />
        <Inventory skills={content.skills} />
        <GrassDivider />
        <Builds projects={content.projects} />
        <GrassDivider />
        {content.ai.length > 0 && (
          <>
            <AiSection ai={content.ai} />
            <GrassDivider />
          </>
        )}
        <Education education={content.education} achievements={content.achievements} />
        <GrassDivider />
        <Cats cats={content.cats} />
        <GrassDivider />
        {content.media.length > 0 && (
          <>
            <Media media={content.media} />
            <GrassDivider />
          </>
        )}
        <ContactBlock contact={content.contact} languages={content.profile.languages} cats={content.cats} />
      </main>
      <Footer />
    </div>
  );
}
