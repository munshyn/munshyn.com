export function ResumeNav() {
  return (
    <nav aria-label="Résumé sections" className="rnav">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">Home</a>
      <a href="#quests">Experience</a>
      <a href="#inventory">Skills</a>
      <a href="#builds">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  );
}
