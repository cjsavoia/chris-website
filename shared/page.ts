import { home } from './addresses.ts';
import { type Html, html } from './html.ts';
import { robot } from './robot/view.ts';
import { look } from './settings/view.ts';

export type Page = {
  readonly title: string;
  readonly description: string;
  readonly main: Html;
  readonly menu?: { readonly name: string; readonly place: number };
  readonly robot?: true;
  readonly hasOwnHeading?: true;
  readonly scripts?: readonly string[];
  readonly unlisted?: true;
  readonly picture?: { readonly path: string; readonly description: string };
  readonly file?: { readonly path: string; readonly content: string };
};
export type Pages = ReadonlyMap<string, Page>;

const siteName = 'Chris Savoia';
const usualPicture = {
  path: '/share-robot.png',
  description: 'A Universal Robots arm with a laser, etching the name Chris Savoia.',
} as const;

const listing = (
  address: string,
  { title, description, picture = usualPicture }: Page,
): Html => html`
    <link rel="canonical" href="${address}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${siteName}">
    <meta property="og:url" content="${address}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${home}${picture.path}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${picture.description}">
    <meta name="twitter:card" content="summary_large_image">`;

const owner: Html = {
  markup: `
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      url: home,
      author: { '@type': 'Person', name: siteName, url: home },
    })}</script>`,
};

const markOf = (path: string, current: string): Html | '' => {
  if (path === current) {
    return { markup: ' aria-current="page"' };
  }
  return path !== '/' && current.startsWith(`${path}/`) ? { markup: ' aria-current="true"' } : '';
};

const linkTo = (path: string, name: string, current: string): Html => html`
        <a class="pill" href="${path}"${markOf(path, current)}>${name}</a>`;

const linksTo = (pages: Pages, current: string): Html =>
  html`${[...pages]
    .flatMap(([path, { menu }]) => (menu ? [{ path, ...menu }] : []))
    .sort((one, other) => one.place - other.place)
    .map(({ path, name }) => linkTo(path, name, current))}`;

const nameAndSettings = html`
      <a href="/">${siteName}</a>${look}`;

const header = (links: Html, start: Html | ''): Html => html`
    <header class="${start ? 'header' : 'header beside'}">${start}
      <button type="button" class="bar" popovertarget="menu" aria-label="Menu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7h14M3 13h14"/></svg></button>
      <nav class="menu bar" id="menu" aria-label="Pages" popover>${links}
      </nav>
    </header>`;

const startOf = ({ hasOwnHeading }: Page, isHome: boolean): Html | '' => {
  if (hasOwnHeading) {
    return '';
  }
  return isHome ? look : nameAndSettings;
};

const front = (links: Html): Html => html`
    <nav class="front" aria-label="Main pages">${links}
    </nav>`;

const visitCounter = html`
    <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${JSON.stringify({ token: '47e5a163b92a4996bf814177e7f674bb' })}"></script>`;

export const renderPage = (path: string, page: Page, pages: Pages): string => {
  const links = linksTo(pages, path);
  const isHome = path === '/';
  return html`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>${page.title}</title>
    <meta name="description" content="${page.description}">${
      page.unlisted
        ? html`
    <meta name="robots" content="noindex">`
        : listing(home + path, page)
    }${isHome ? owner : ''}
    <link rel="icon" href="/gripper-32.png" type="image/png" sizes="32x32">
    <link rel="icon" href="/gripper.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/gripper-180.png">
    <link rel="preload" href="/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/site.css">
    <script type="module" blocking="render" src="/scripts/settings-start.js"></script>${[
      'settings',
      ...(page.scripts ?? []),
    ].map(
      (name) => html`
    <script type="module" src="/scripts/${name}.js"></script>`,
    )}${visitCounter}
  </head>
  <body>${page.robot ? robot : ''}${header(html`${linkTo('/', 'Home', path)}${links}`, startOf(page, isHome))}
    <main>${page.main}</main>${isHome ? front(links) : ''}
    <footer>
      <span>© ${siteName}</span>
      <a href="/legal">Legal</a>
    </footer>
  </body>
</html>
`.markup;
};

export const renderSitemap = (paths: readonly string[]): string =>
  html`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(
    (path) => html`
  <url><loc>${home}${path}</loc></url>`,
  )}
</urlset>
`.markup;
