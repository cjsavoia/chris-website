import { home } from './addresses.ts';
import { type Html, html } from './html.ts';

export type Page = {
  readonly title: string;
  readonly description: string;
  readonly main: Html;
  readonly startScripts?: readonly string[];
  readonly scripts?: readonly string[];
  readonly unlisted?: true;
};

const siteName = 'Chris Savoia';

const listing = (address: string, { title, description }: Page): Html => html`
    <link rel="canonical" href="${address}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${siteName}">
    <meta property="og:url" content="${address}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${home}/share-robot.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="A Universal Robots arm with a laser, etching a drawing of a car engine beside a list of links.">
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

export const renderPage = (path: string, page: Page): string =>
  html`<!doctype html>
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
    }${path === '/' ? owner : ''}
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="preload" href="/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/site.css">${(page.startScripts ?? []).map(
      (name) => html`
    <script type="module" blocking="render" src="/scripts/${name}-start.js"></script>`,
    )}${(page.scripts ?? []).map(
      (name) => html`
    <script type="module" src="/scripts/${name}.js"></script>`,
    )}
  </head>
  <body>
    <main>${page.main}</main>
  </body>
</html>
`.markup;

export const renderSitemap = (paths: readonly string[]): string =>
  html`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(
    (path) => html`
  <url><loc>${home}${path}</loc></url>`,
  )}
</urlset>
`.markup;
