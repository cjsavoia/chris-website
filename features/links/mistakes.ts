import type { Mistake } from '../../shared/mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'shared/cards/cards.css',
    from: '.cards :is(p, small) {',
    to: '.cards em {',
    caughtBy: 'summaries and website names are quieter than titles',
  },
  {
    file: 'shared/cards/browser.ts',
    from: "item.addEventListener('pointerenter'",
    to: "item.addEventListener('click'",
    caughtBy: 'the gripper brings the drawing of the link a visitor picks',
  },
  {
    file: 'shared/cards/find.ts',
    from: 'words.every(',
    to: 'words.some(',
    caughtBy: 'a visitor narrows the links by word and topic',
  },
  {
    file: 'shared/find/typing.ts',
    from: 'ctrlKey || metaKey || altKey',
    to: 'altKey',
    caughtBy: 'shortcuts and Space keep their own meaning',
  },
  {
    file: 'shared/find/find.css',
    from: 'position: sticky;',
    to: 'position: static;',
    caughtBy: 'on a phone, the search stays at the top',
  },
  {
    file: 'shared/find/topics.css',
    from: ':not([aria-pressed="true"]):hover',
    to: ':hover',
    caughtBy: 'a chosen topic stays readable under the mouse',
  },
  {
    file: 'shared/find/sideways.ts',
    from: 'Math.min(Math.max(wanted, 0), furthest())',
    to: 'wanted',
    caughtBy: 'the topics never slide past either end',
  },
  {
    file: 'shared/find/fold.css',
    from: 'margin-bottom: calc(1.25rem + var(--bar));',
    to: 'margin-bottom: 0;',
    caughtBy: 'on a phone, the topics fold into the settings while the page scrolls',
  },
  {
    file: 'shared/cards/delivery.ts',
    from: 'next: waiting.find((etching) => etching === pointedAt()) ?? waiting[0],',
    to: 'next: undefined,',
    caughtBy: 'in the grid, the gripper brings each drawing on the screen to its tile',
  },
  {
    file: 'shared/robot/room.ts',
    from: 'const clearOfBottom = 0.88;',
    to: 'const clearOfBottom = 2;',
    caughtBy: 'on a computer, the robot draws every link that is fully on the screen, and no other',
  },
  {
    file: 'shared/cards/browser.ts',
    from: '.inert = isGrid',
    to: '.inert = false',
    caughtBy: 'a tile opens its link wherever it is tapped',
  },
  {
    file: 'shared/cards/handle.ts',
    from: 'movementY / track()',
    to: 'movementY / innerWidth / track()',
    caughtBy: 'the handle that the gripper pulls scrolls the page',
  },
  {
    file: 'features/links/export.ts',
    from: 'link.topic === topic',
    to: 'link.topic !== topic',
    caughtBy: 'a visitor can take every link along, in a file that browsers import',
  },
  {
    file: 'shared/cards/browser.ts',
    from: 'pullExport(search);',
    to: '',
    caughtBy: 'at the bottom of the page, the export button flies there from the settings',
  },
  {
    file: 'features/links/tables.ts',
    from: "'^https://(www",
    to: "'^https://(ww",
    caughtBy:
      'a bookmark with an address that is taken, written differently is refused, with the line and the reason',
  },
  {
    file: 'features/links/content.sql',
    from: "'Stories', 'coding-machines'",
    to: "'Stories', 'coding-machine'",
    caughtBy: 'every bookmark has its drawing, and every drawing its bookmark',
  },
  {
    file: 'shared/database/rows.ts',
    from: 'Number(position) - 1',
    to: '0',
    caughtBy: 'a missing comma between two bookmarks is pointed out',
  },
  {
    file: 'shared/cards/next.ts',
    from: 'latest = next ?? now;',
    to: 'latest = now;',
    caughtBy: 'on a computer, the robot draws every link that is fully on the screen, and no other',
  },
  {
    file: 'shared/find/fold.ts',
    from: 'isScrolled || (isOpen() && small.matches)',
    to: 'isScrolled',
    caughtBy: 'on a phone, the topics grow into the settings and back',
  },
  {
    file: 'shared/find/fold.css',
    from: '.topics.zapping {\n  position: absolute;',
    to: '.topics.zapping {',
    caughtBy: 'the topics fly into the settings button as the page scrolls',
  },
];
