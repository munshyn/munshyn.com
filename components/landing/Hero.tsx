import type { Content } from '@/content/types';
import { Button } from '@/components/ui/Button';
import { PlaySoon } from '@/components/ui/PlaySoon';
import { PlayButton } from './PlayButton';
import { ContactLinks } from '@/components/contact/ContactLinks';
import { CatYard } from './CatYard';
import { SkySceneClouds } from './SkyLife';

export function Hero({ content }: { content: Content }) {
  return (
    <div className="landing" id="top">
      <div className="landing-copy">
        <div className="landing-hello">Hi, I&apos;m</div>
        <h1 className="landing-name">{content.profile.name}</h1>
        <p className="landing-role">{content.profile.role}</p>
        <p className="landing-pitch">{`${content.profile.headline} ${content.profile.pitch}`}</p>
        <p className="home-open">
          <span aria-hidden="true" className="home-open-dot" />
          {content.profile.openTo}
        </p>
        <div className="landing-ctas">
          {content.features.play && <PlayButton />}
          <Button href="#work" variant={content.features.play ? 'stone' : 'lantern'}>
            See my work
          </Button>
          {!content.features.play && <PlaySoon />}
          <ContactLinks contact={content.contact} variant="buttons" />
        </div>
        <div className="home-cue" aria-hidden="true">
          Scroll for my work
        </div>
      </div>
      <div className="landing-scene">
        <SkySceneClouds />
        <CatYard cats={content.cats} />
      </div>
    </div>
  );
}
