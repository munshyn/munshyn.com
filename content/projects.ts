import type { Project } from './types';

export const projects: Project[] = [
  {
    slug: 'home-server',
    title: 'Home server',
    year: 2025,
    summary: 'Legacy hardware turned into a headless Linux server running Dockerised modded game servers.',
    stack: ['Linux', 'Docker', 'Bash', 'DuckDNS'],
    highlights: [
      'DuckDNS and Bash for dynamic DNS.',
      'SSH hardening, firewall and port forwarding.',
      'Performance tuning.',
    ],
  },
  {
    slug: 'vue-workshop',
    title: 'Vue.js workshop app',
    year: 2024,
    summary: 'Open-source teaching SPA used live in a student workshop.',
    stack: ['Vue.js'],
    highlights: ['Used live in a student workshop.'],
    links: { live: 'TODO vue app url' },
  },
  {
    slug: 'this-site',
    title: 'This website',
    year: 2026,
    summary: 'Next.js, React Three Fiber and Rapier. Public repo.',
    stack: ['Next.js', 'React Three Fiber', 'Rapier'],
    highlights: ['Public repository.'],
    links: { repo: 'https://github.com/munshyn/munshyn.com' },
  },
];
