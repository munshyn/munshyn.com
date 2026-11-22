import type { Content } from '@/content/types';
import { heroScene } from '@/lib/voxel/models/scenes';
import { IsoArt } from '@/components/ui/IsoArt';
import { Button } from '@/components/ui/Button';
import { ContactLinks } from '@/components/contact/ContactLinks';

const ART_LABEL = "The name HUSNY built from blocks, with Husny's silver tabby cat sitting at the end";

export function Hero({ content }: { content: Content }) {
  return (
    <div className="landing">
      <div className="landing-copy">
        <div className="landing-hello">Hi, I&apos;m</div>
        <h1 className="landing-name">{content.profile.name}</h1>
        <p className="landing-pitch">{content.profile.pitch}</p>
        <div className="landing-ctas">
          {content.features.play && (
            <Button href="/play" variant="lantern" data-umami-event="play-start">
              Play as my cat
            </Button>
          )}
          <Button
            href="/resume"
            variant={content.features.play ? 'stone' : 'lantern'}
            data-umami-event="resume-view-open"
          >
            Read the résumé
          </Button>
          <ContactLinks contact={content.contact} variant="buttons" />
        </div>
      </div>
      <div className="landing-scene">
        <IsoArt voxels={heroScene()} label={ART_LABEL} />
      </div>
    </div>
  );
}
