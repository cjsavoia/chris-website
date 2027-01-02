import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { type Browser, chromium } from '@playwright/test';
import { groups } from './features/map/groups.ts';
import { pictureOf } from './features/map/picture.ts';
import { addressOf } from './features/map/words.ts';

const port = 8899;
const site = `http://127.0.0.1:${port}`;
const types: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
};
const size = { width: 600, height: 315 } as const;
const atOnce = 4;
const settling = 500;
const styles = `
  body::before, .globe::before, .globe::after, body > :not(main), .top, .areas, .slot, .found, .chosen .action, .chosen p, .credit, .globe .bar { display: none !important; }
  .map { --above: 0px !important; margin: 0 !important; }
  .globe:not([hidden]) { position: fixed; inset: 0 !important; width: 100vw; height: 100vh !important; margin: 0 !important; }
  .globe canvas { height: 100vh !important; mask-image: none; transform: none !important; }
  .chosen { position: fixed; z-index: 3; inset: auto 0 0; display: block !important; padding: 3rem 1.5rem 1.25rem !important; background: linear-gradient(transparent, var(--page) 70%); }
  .chosen h2 { position: static; overflow: visible; width: auto; height: auto; clip-path: none; font-size: 2.75rem; line-height: 1; letter-spacing: -0.04em; }
`;

const take = async (chrome: Browser, name: string): Promise<void> => {
  const page = await chrome.newPage({
    viewport: size,
    deviceScaleFactor: 2,
    bypassCSP: true,
    reducedMotion: 'reduce',
  });
  await page.addInitScript((content) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(content);
    document.adoptedStyleSheets.push(sheet);
  }, styles);
  await page.goto(`${site}${addressOf(name)}?view=dark`);
  await setTimeout(settling);
  await page.locator('.globe canvas[data-still]').waitFor({ state: 'attached' });
  await page.waitForLoadState('networkidle');
  const { path } = pictureOf(name);
  await page.screenshot({ path: `features/map${path}`, type: 'jpeg', quality: 55 });
  await page.close();
};

const server = createServer(({ url = '/' }, response) => {
  const { pathname } = new URL(url, site);
  const file = [`dist${pathname}`, `dist${pathname}.html`].find(
    (path) => extname(path) && existsSync(path),
  );
  response.writeHead(file ? 200 : 404, { 'Content-Type': types[extname(file ?? '')] ?? '' });
  response.end(file && readFileSync(file));
}).listen(port);
const browser = await chromium.launch();
const waiting = groups.map(({ name }) => name);
mkdirSync(dirname(`features/map${pictureOf('').path}`), { recursive: true });
const takeNext = async (): Promise<void> => {
  const name = waiting.shift();
  if (name) {
    await take(browser, name);
    await takeNext();
  }
};
await Promise.all(Array.from({ length: atOnce }, takeNext));
await browser.close();
server.close();
