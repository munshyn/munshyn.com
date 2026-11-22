import type { Contact, Features, Profile } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { Button } from '@/components/ui/Button';
import { IsoArt } from '@/components/ui/IsoArt';
import { EmailLink } from '@/components/contact/EmailLink';
import { catPortrait } from '@/lib/voxel/models/scenes';
import { isRealUrl } from './format';

type Props = { profile: Profile; contact: Contact; features: Features };

export function ResumeHero({ profile, contact, features }: Props) {
  return (
    <section id="intro" className="qhero">
      <div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="qhero-id">
          {`${profile.name}, software engineer in ${profile.location}`}
        </a>
        <h1>{profile.headline}</h1>
        <p>{profile.intro}</p>
        <div className="qhero-ctas">
          {isRealUrl(contact.email) && (
            <EmailLink email={contact.email} variant="lantern">
              Email me
            </EmailLink>
          )}
          {isRealUrl(contact.linkedin) && (
            <Button
              href={contact.linkedin}
              variant="stone"
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="contact-linkedin"
            >
              LinkedIn
            </Button>
          )}
          {features.play && (
            <Button href="/play" variant="stone" data-umami-event="play-start">
              Play as my cat
            </Button>
          )}
        </div>
      </div>
      <Bevel className="scene">
        <IsoArt voxels={catPortrait()} label="Husny's cat in blocks" />
      </Bevel>
    </section>
  );
}
