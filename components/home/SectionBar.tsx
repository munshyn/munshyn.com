import { SectionSpy } from './SectionSpy';

const IDS = ['work', 'projects', 'about', 'stack', 'contact'];
const LABELS = ['Work', 'Projects', 'About', 'Stack', 'Contact'];

export function SectionBar({ name }: { name: string }) {
  return (
    <nav aria-label="Sections" className="hbar">
      <a href="#top" className="hbar-home">
        {name}
      </a>
      {IDS.map((id, i) => (
        <a key={id} href={`#${id}`}>
          {LABELS[i]}
        </a>
      ))}
      <SectionSpy ids={IDS} />
    </nav>
  );
}
