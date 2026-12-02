import type { Cat, Contact, Features, Profile, Role, Skill } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { Button } from '@/components/ui/Button';
import { IsoArt } from '@/components/ui/IsoArt';
import { PlaySoon } from '@/components/ui/PlaySoon';
import { EmailLink } from '@/components/contact/EmailLink';
import { yardMini } from '@/lib/voxel/models/yard';
import { factChips } from './facts';
import { isRealUrl } from '@/lib/url';

type Props = {
  profile: Profile;
  contact: Contact;
  features: Features;
  cats: Cat[];
  roles: Role[];
  skills: Skill[];
};

export function ResumeHero({ profile, contact, features, cats, roles, skills }: Props) {
  return (
    <section id="intro" className="qhero">
      <div>
        <h1>{profile.name}</h1>
        <p className="qhero-role">{`${profile.role} · ${profile.location}`}</p>
        <blockquote className="qhero-quote">{profile.headline}</blockquote>
        <p>{profile.intro}</p>
        <ul className="qhero-facts" role="list">
          {factChips({ roles, skills, profile }).map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>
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
          {features.play ? (
            <Button href="/play" variant="stone" data-umami-event="play-start">
              Play as my cat
            </Button>
          ) : (
            <PlaySoon />
          )}
        </div>
      </div>
      <Bevel className="scene">
        <IsoArt voxels={yardMini(cats[0]?.coat)} label="A little cat yard in blocks" />
      </Bevel>
    </section>
  );
}
