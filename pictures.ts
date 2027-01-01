import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname } from 'node:path';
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
const styles = `
  body::before, body > :not(main), .top, .areas, .found, .share, .chosen p, .credit, .globe .bar { display: none !important; }
  .globe:not([hidden]) { position: fixed; inset: 0; width: 100vw; margin: 0; }
  .globe canvas { height: 100vh; mask-image: none; }
  .chosen { position: fixed; inset: auto 0 0; display: block !important; padding: 3rem 1.5rem 1.25rem !important; background: linear-gradient(transparent, var(--page) 70%); }
  .chosen h2 { font-size: 2.75rem; line-height: 1; letter-spacing: -0.04em; }
`;

const take = async (chrome: Browser, name: string): Promise<void> => {
  const page = await chrome.newPage({
    viewport: size,
    deviceScaleFactor: 2,
    bypassCSP: true,
    reducedMotion: 'reduce',
  });
  await page.goto(`${site}${addressOf(name)}?view=dark&tool=gripper`);
  await page.addStyleTag({ content: styles });
  await page.locator('.arm canvas[data-rest]').waitFor({ state: 'attached' });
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
