import type { Metadata } from 'next';
import { content } from '@/content';
import { ResumeHero } from '@/components/resume/ResumeHero';
import { QuestLog } from '@/components/resume/QuestLog';
import { Inventory } from '@/components/resume/Inventory';
import { Builds } from '@/components/resume/Builds';
import { AiSection } from '@/components/resume/AiSection';
import { Achievements } from '@/components/resume/Achievements';
import { Media } from '@/components/resume/Media';
import { Cats } from '@/components/resume/Cats';
import { ContactBlock } from '@/components/resume/ContactBlock';
import { Footer } from '@/components/resume/Footer';

export const metadata: Metadata = {
  title: 'Résumé',
  description: content.profile.pitch,
  alternates: { canonical: '/resume' },
  openGraph: { title: 'Résumé, Husny Musharraf', url: '/resume' },
  twitter: { title: 'Résumé, Husny Musharraf' },
};

export default function ResumePage() {
  return (
    <div className="qv">
      <main id="main" className="qv-inner">
        <ResumeHero profile={content.profile} contact={content.contact} features={content.features} />
        <QuestLog roles={content.roles} />
        <Inventory skills={content.skills} />
        <Builds projects={content.projects} />
        <AiSection ai={content.ai} />
        <Achievements achievements={content.achievements} />
        <Media media={content.media} />
        <Cats cats={content.cats} />
        <ContactBlock contact={content.contact} languages={content.profile.languages} />
      </main>
      <Footer />
    </div>
  );
}
