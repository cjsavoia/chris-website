import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/experience/browser.ts',
    from: "addEventListener('scroll', arm.wake, { passive: true });",
    to: '',
    caughtBy: 'the robot draws each job as a visitor reaches it',
  },
  {
    file: 'features/experience/view.ts',
    from: 'place(joined ?? departed ?? thisYear)',
    to: 'place(firstYear)',
    caughtBy: 'the bar over each job covers its years',
  },
];
