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
    summary: 'An old laptop turned into a headless Linux server that runs Modded Minecraft servers in Docker for my friends.',
    stack: ['Linux', 'Docker', 'Cloudflare'],
    highlights: [
      'Cloudflare for DNS, with Cloudflare DDNS keeping the address up to date.',
      'SSH hardening, firewall and port forwarding.',
      'Performance tuning.',
    ],
    links: { repo: 'https://github.com/munshyn/home-server'},
  },
  {
    slug: 'overwatch-editor',
    title: 'Overwatch auto-editor',
    year: 2026,
    summary: 'A desktop app that turns my Overwatch gameplay recordings into edited clips.',
    stack: ['Python', 'AI-assisted', 'FFmpeg'],
    highlights: ['Detects kills from the game on-screen UIs.', 'Exports clips ready for YouTube Shorts.'],
    links: { repo: 'https://github.com/munshyn/ow-autoeditor' },
  },
];
