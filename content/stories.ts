import type { Story } from './types';

export const stories: Story[] = [
  {
    title: 'A card program, end to end',
    problem: 'Launch a payment card with a web app, a mobile app and a backend, all at once.',
    did: 'Wrote the code for all three apps, and led 2–3 developers through the build.',
    result: 'TODO result: users, cards issued, launch date',
    stack: ['React', 'React Native', 'Node.js'],
  },
  {
    title: 'Jobs that retry instead of failing',
    problem: 'Background jobs failed quietly and needed people to fix them by hand.',
    did: 'Rebuilt them with automatic retries, a place for failed jobs to wait, and safer scheduling.',
    result: 'TODO result: e.g. fewer manual fixes per week',
    stack: ['Laravel', 'NestJS', 'queues'],
  },
  {
    title: 'Dashboards that answer in under a second',
    problem: 'The admin team needed live numbers from a busy database.',
    did: 'Built the dashboards and tuned the queries behind them.',
    result: 'Sub-second answers. TODO who used it and how often',
    stack: ['Vue.js', 'ChartJS', 'Laravel', 'MySQL'],
  },
  {
    title: 'Buying crypto with a card, safely',
    problem:
      'Users needed to pay by card to buy crypto, through a gateway that was secure and met the payment rules.',
    did: 'Owned the backend design for the purchase flow and connected it to the Nuvei payment API.',
    result: 'TODO result: e.g. purchases processed, launch date',
    stack: ['Laravel', 'Nuvei API', 'MySQL'],
  },
];
