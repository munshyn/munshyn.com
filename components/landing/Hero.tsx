import type { Content } from '@/content/types';
import { Button } from '@/components/ui/Button';
import { PlaySoon } from '@/components/ui/PlaySoon';
import { PlayButton } from './PlayButton';
import { ContactLinks } from '@/components/contact/ContactLinks';
import { CatYard } from './CatYard';
import { SkySceneClouds } from './SkyLife';

export function Hero({ content }: { content: Content }) {
  return (
    <div className="landing">
      <div className="landing-copy">
        <div className="landing-hello">Hi, I&apos;m</div>
        <h1 className="landing-name">{content.profile.name}</h1>
        <p className="landing-role">{content.profile.role}</p>
        <p className="landing-pitch">{content.profile.pitch}</p>
        <div className="landing-ctas">
          {content.features.play && <PlayButton />}
          <Button
            href="/resume"
            variant={content.features.play ? 'stone' : 'lantern'}
            data-umami-event="resume-view-open"
          >
            Read the résumé
          </Button>
          {!content.features.play && <PlaySoon />}
          <ContactLinks contact={content.contact} variant="buttons" />
        </div>
      </div>
      <div className="landing-scene">
        <SkySceneClouds />
        <CatYard cats={content.cats} />
      </div>
    </div>
  );
}
