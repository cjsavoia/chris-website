import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/projects/page.ts',
    from: "scripts: ['cards']",
    to: 'scripts: []',
    caughtBy: 'a visitor searches the websites, which have no topics',
  },
  {
    file: 'features/projects/content.sql',
    from: "'durrt-rigs'",
    to: "'durrt-rig'",
    caughtBy: 'every website has one drawing, and every drawing a website',
  },
];
