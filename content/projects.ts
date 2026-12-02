import type { Project } from './types';

export const projects: Project[] = [
  {
    slug: 'this-site',
    title: 'This website',
    year: 2026,
    summary:
      'A block-built town with a cat yard, drawn on the server so the page stays fast. A 3D version is on the way.',
    stack: ['Next.js', 'React Three Fiber', 'Rapier'],
    highlights: ['Public repository.'],
    links: { repo: 'https://github.com/munshyn/munshyn.com' },
  },
  {
    slug: 'home-server',
    title: 'Home server',
    year: 2025,
    summary: 'An old PC turned into a headless Linux server that runs game servers in Docker for my friends.',
    stack: ['Linux', 'Docker', 'Bash'],
    highlights: [
      'DuckDNS and Bash for dynamic DNS.',
      'SSH hardening, firewall and port forwarding.',
      'Performance tuning.',
    ],
  },
  {
    slug: 'overwatch-editor',
    title: 'Overwatch auto-editor',
    year: 2026,
    summary: 'TODO description: a desktop app that turns my Overwatch gameplay recordings into edited clips.',
    stack: ['Desktop app', 'AI-assisted'],
    highlights: [],
    links: { repo: 'TODO github link' },
  },
];
