import type { Skill } from './types';

// TODO confirm years: years beyond the core four are the designer's estimates from the mockup.
export const skills: Skill[] = [
  { name: 'React', group: 'frontend', color: '#3FB8C9', core: true, years: 3 },
  { name: 'React Native', group: 'mobile', color: '#5AA9E6', core: true, years: 3 },
  { name: 'Laravel', group: 'backend', color: '#F2675A', core: true, years: 3 },
  { name: 'NestJS', group: 'backend', color: '#E8475F', core: true, years: 3 },
  { name: 'TypeScript', group: 'frontend', color: '#4A7FD1', years: 3 },
  { name: 'JavaScript', group: 'frontend', color: '#E0B040' },
  { name: 'PHP', group: 'backend', color: '#8B87C4', years: 3 },
  { name: 'Node.js', group: 'backend', color: '#6E9A3E', years: 3 },
  { name: 'Vue.js', group: 'frontend', color: '#4FB286', years: 2 },
  { name: 'Next.js', group: 'frontend', color: '#E7E2D6', years: 1 },
  { name: 'ChartJS', group: 'frontend', color: '#B5523B', years: 1 },
  { name: 'SQL', group: 'data', color: '#7E7A8C' },
  { name: 'MySQL', group: 'data', color: '#D99A3C', years: 3 },
  { name: 'PostgreSQL', group: 'data', color: '#5B83B5', years: 2 },
  { name: 'NoSQL', group: 'data', color: '#9C6FB0' },
  { name: 'HTML/CSS', group: 'frontend', color: '#F2A98A' },
  { name: 'Docker', group: 'tools', color: '#3D9BD9', years: 2 },
  { name: 'Git', group: 'tools', color: '#C98A1E' },
  { name: 'Linux', group: 'tools', color: '#FFD34E', years: 1 },
  { name: 'Atlassian tools', group: 'tools', color: '#5B4C9E', blurb: 'Jira, Confluence and Bitbucket' },
];
