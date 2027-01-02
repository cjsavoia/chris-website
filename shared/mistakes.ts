import type { Mistake } from './mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'shared/find/heading.css',
    from: 'font-size: 10vw;',
    to: '',
    caughtBy: '/bookmarks keeps its name on one line and leaves the top right corner free',
  },
  {
    file: 'shared/base.css',
    from: 'justify-content: space-between;',
    to: '',
    caughtBy: '/ fits every screen, down to the small legal link, and counts the visit once',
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
    file: 'public/_headers',
    from: ' https://cloudflareinsights.com;',
    to: ';',
    caughtBy: '/ fits every screen, down to the small legal link, and counts the visit once',
  },
  {
    file: 'public/_headers',
    from: ' https://static.cloudflareinsights.com;',
    to: ';',
    caughtBy:
      '/no-such-page fits every screen, down to the small legal link, and counts the visit once',
  },
  {
    file: 'shared/base.css',
    from: 'margin: 0;',
    to: 'margin: 0;\n  min-width: 25rem;',
    caughtBy: '/ fits every screen, down to the small legal link, and counts the visit once',
  },
  {
    file: 'shared/base.css',
    from: '  padding-block: 1.75rem;',
    to: '  padding-block: 40rem 0;',
    caughtBy:
      '/no-such-page fits every screen, down to the small legal link, and counts the visit once',
  },
  {
    file: 'shared/base.css',
    from: '--quiet: light-dark(#6b6b67',
    to: '--quiet: light-dark(#cccccc',
    caughtBy: '/ is accessible in light and dark mode',
  },
  {
    file: 'shared/settings/switches.css',
    from: 'color-scheme: only light;',
    to: 'color-scheme: light dark;',
    caughtBy: 'Scan is dark and Drawing is light',
  },
  {
    file: 'shared/base.css',
    from: 'touch-action: manipulation;',
    to: '',
    caughtBy: 'quick taps on a button never zoom /map',
  },
  {
    file: 'settings/remember.ts',
    from: 'option.value === readAddress(option.name)',
    to: 'option.defaultChecked',
    caughtBy: 'the address keeps the settings that were changed',
  },
  {
    file: 'shared/bar.css',
    from: 'padding: var(--bar-gap);',
    to: 'padding: 1rem var(--bar-gap) var(--bar-gap);',
    caughtBy: 'every bar curves around its chosen pill with the same gap on each side',
  },
  {
    file: 'public/_headers',
    from: '  X-Content-Type-Options: nosniff\n',
    to: '',
    caughtBy: 'every page is sent with security headers',
  },
  {
    file: 'public/_headers',
    from: '  X-Frame-Options: DENY\n',
    to: '',
    caughtBy: 'every page is sent with security headers',
  },
  {
    file: 'worker.ts',
    from: "  'X-Frame-Options',\n",
    to: '',
    caughtBy: 'www.chrissavoia.com leads to the same page',
  },
  {
    file: 'wrangler.json',
    from: '"robot", ',
    to: '',
    caughtBy: 'a change in any folder of the site rebuilds it',
  },
  {
    file: 'shared/page.ts',
    from: '/share-robot.png',
    to: '/missing.png',
    caughtBy: 'every page can be shared and found',
  },
  {
    file: 'build.ts',
    from: 'renderSitemap(listed)',
    to: 'renderSitemap(listed.slice(1))',
    caughtBy: 'search engines find every page',
  },
  {
    file: 'shared/page.ts',
    from: 'one.place - other.place',
    to: 'one.place - other.place).slice(1',
    caughtBy: 'the menu leads to every page and marks the one a visitor is on',
  },
  {
    file: 'shared/page.ts',
    from: 'return isHome ? look : nameAndSettings;',
    to: "return isHome ? '' : nameAndSettings;",
    caughtBy: 'on a phone, every page has the menu in the same place',
  },
  {
    file: 'shared/menu.css',
    from: '.header .menu:popover-open',
    to: '.header .menu',
    caughtBy: 'on a phone, a button opens the menu',
  },
  {
    file: 'settings/remember.ts',
    from: 'address.searchParams.set(input.name, input.value);',
    to: '',
    caughtBy: 'the settings stay from page to page, in the address and nowhere else',
  },
  {
    file: 'shared/settings/settings.ts',
    from: "option('laser', 'Laser'), option('gripper', 'Gripper')",
    to: "option('gripper', 'Gripper'), option('laser', 'Laser')",
    caughtBy: 'the laser is the usual tool on every page with a robot',
  },
  {
    file: 'settings/view.ts',
    from: 'index === 0',
    to: 'index === 1',
    caughtBy: 'any site can describe its own settings, and the first option is the usual one',
  },
  {
    file: 'shared/page.ts',
    from: 'href="/gripper-180.png"',
    to: 'href="/gripper-181.png"',
    caughtBy: 'every file and address that a page uses is there',
  },
];
