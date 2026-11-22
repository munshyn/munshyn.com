import type { Role } from './types';

// Newest first.
export const roles: Role[] = [
  {
    company: 'Clarity Techworks',
    title: 'Software Developer',
    start: '2025-01',
    end: '2026-05',
    highlights: [
      'Led and mentored 2–3 developers (planning, code review, standards).',
      'Architected and delivered an end-to-end crypto card program (web, mobile, backend: Node.js, React, React Native).',
      'Partnered with QA to cut production defects.',
      'Re-engineered transaction processing and background jobs with automated retries, dead-letter queues and resilient scheduling.',
      'Automated card-issuance workflows.',
      'Designed fiat deposits, fiat-to-crypto swaps and card top-ups with reliable ledger sync and atomic transactions.',
    ],
  },
  {
    company: 'Clarity Techworks',
    title: 'Junior Software Developer',
    start: '2023-09',
    end: '2024-12',
    highlights: [
      'Built full-stack features and APIs with Vue.js and Laravel.',
      'Led planning and code review for 1–2 developers.',
      'Owned backend architecture for crypto purchase flows with the Nuvei payment API.',
      'Architected a crypto staking feature (dynamic yield, lock-ups, automated rewards).',
      'Built high-throughput admin dashboards (Vue.js, ChartJS and Laravel) with sub-second queries.',
    ],
  },
];
