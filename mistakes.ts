export type Mistake = {
  readonly file: string;
  readonly from: string;
  readonly to: string;
  readonly caughtBy: string;
};

export const mistakes: readonly Mistake[] = [
  {
    file: 'features/links/heading.css',
    from: 'font-size: 11vw;',
    to: '',
    caughtBy: 'the name of the page stays on one line and leaves the top right corner free',
  },
  {
    file: 'worker.ts',
    from: 'redirected.has(hostname) ?',
    to: "hostname.startsWith('chris-website') ?",
    caughtBy: 'www.chrissavoia.com leads to the same page',
  },
  {
    file: 'worker.ts',
    from: "  'Content-Security-Policy',\n",
    to: '',
    caughtBy: 'www.chrissavoia.com leads to the same page',
  },
  {
    file: 'shared/base.css',
    from: 'margin: 0;',
    to: 'margin: 0;\n  min-width: 25rem;',
    caughtBy: '/ fits every screen',
  },
  {
    file: 'shared/base.css',
    from: '  padding: 1.75rem 2rem;',
    to: '  padding: 40rem 0 0;',
    caughtBy: '/no-such-page fits every screen',
  },
  {
    file: 'shared/base.css',
    from: '--quiet: light-dark(#6b6b67',
    to: '--quiet: light-dark(#cccccc',
    caughtBy: '/ is accessible in light and dark mode',
  },
  {
    file: 'features/links/browser.ts',
    from: "item.addEventListener('pointerenter'",
    to: "item.addEventListener('click'",
    caughtBy: 'the gripper brings the drawing of the link a visitor picks',
  },
  {
    file: 'features/links/find.ts',
    from: 'words.every(',
    to: 'words.some(',
    caughtBy: 'a visitor narrows the links by word and topic',
  },
  {
    file: 'features/links/arm/motion.ts',
    from: 'fastest = { tip: 5,',
    to: 'fastest = { tip: 8,',
    caughtBy: 'the gripper stays under 5 m/s and clear of singularities, 1440 wide',
  },
  {
    file: 'features/links/arm/singularities.ts',
    from: 'elbow: 20,',
    to: 'elbow: 1,',
    caughtBy: 'a place that is too far, too close or in line with the wrist is moved clear',
  },
  {
    file: 'features/links/arm/routine.ts',
    from: 'seconds / etchSeconds',
    to: '1',
    caughtBy: 'the laser etches the drawing again',
  },
  {
    file: 'features/links/arm/beam.ts',
    from: "beam.toggleAttribute('hidden', !last);",
    to: "beam.removeAttribute('hidden');",
    caughtBy: 'the laser beam goes out when a drawing is done',
  },
  {
    file: 'features/links/switches.css',
    from: 'color-scheme: only light;',
    to: 'color-scheme: light dark;',
    caughtBy: 'Scan is dark and Drawing is light',
  },
  {
    file: 'features/links/typing.ts',
    from: 'ctrlKey || metaKey || altKey',
    to: 'altKey',
    caughtBy: 'shortcuts and Space keep their own meaning',
  },
  {
    file: 'features/links/find.css',
    from: 'position: sticky;',
    to: 'position: static;',
    caughtBy: 'on a phone, the search stays at the top',
  },
  {
    file: 'features/links/find.css',
    from: ':not([aria-pressed="true"]):hover',
    to: ':hover',
    caughtBy: 'a chosen topic stays readable under the mouse',
  },
  {
    file: 'features/links/sideways.ts',
    from: 'Math.min(Math.max(wanted, 0), furthest())',
    to: 'wanted',
    caughtBy: 'the topics never slide past either end',
  },
  {
    file: 'features/links/start.ts',
    from: 'option.value === readAddress(option.name)',
    to: 'option.defaultChecked',
    caughtBy: 'the address keeps the settings that were changed',
  },
  {
    file: 'features/links/bar.css',
    from: 'padding: var(--bar-gap);',
    to: 'padding: 1rem var(--bar-gap) var(--bar-gap);',
    caughtBy: 'every bar curves around its chosen pill with the same gap on each side',
  },
  {
    file: 'features/links/settings.css',
    from: 'margin-bottom: calc(1.25rem + var(--bar));',
    to: 'margin-bottom: 0;',
    caughtBy: 'on a phone, the topics fold into the settings while the page scrolls',
  },
  {
    file: 'features/links/delivery.ts',
    from: 'next: carrying,',
    to: 'next: undefined,',
    caughtBy: 'in the grid, the gripper brings each drawing on the screen to its tile',
  },
  {
    file: 'features/links/arm/routine.ts',
    from: 'focus ? scene.view.toWorld(focus()) : spot',
    to: 'spot',
    caughtBy: 'the arm stays calm while the laser etches the grid',
  },
  {
    file: 'features/links/arm/routine.ts',
    from: "tool === 'laser' && picked?.isDone()",
    to: "tool === 'laser'",
    caughtBy: 'the laser follows the scroll handle, but only when nothing is left to etch',
  },
  {
    file: 'features/links/waiting.ts',
    from: 'const clearOfBottom = 0.88;',
    to: 'const clearOfBottom = 2;',
    caughtBy: 'in the grid, a drawing waits until it is clear of the bottom of the screen',
  },
  {
    file: 'features/links/browser.ts',
    from: '.inert = isGrid',
    to: '.inert = false',
    caughtBy: 'a tile opens its link wherever it is tapped',
  },
  {
    file: 'features/links/handle.ts',
    from: 'movementY / track()',
    to: 'movementY / innerWidth / track()',
    caughtBy: 'the handle that the gripper pulls scrolls the page',
  },
  {
    file: 'features/links/arm/kinematics.ts',
    from: 'Math.PI - Math.asin(',
    to: 'Math.PI + Math.asin(',
    caughtBy: 'the arm puts its tool exactly where it is asked to',
  },
  {
    file: 'public/_headers',
    from: '  X-Content-Type-Options: nosniff\n',
    to: '',
    caughtBy: '/ is sent with security headers',
  },
  {
    file: 'features/links/settings.css',
    from: '.topics.zapping {',
    to: '.zapping {',
    caughtBy: 'the topics fly into the settings button as the page scrolls',
  },
  {
    file: 'shared/page.ts',
    from: '/share-robot.png',
    to: '/missing.png',
    caughtBy: '/ can be shared and found',
  },
  {
    file: 'build.ts',
    from: 'renderSitemap(listed)',
    to: 'renderSitemap(listed.slice(1))',
    caughtBy: 'search engines find every page',
  },
];
