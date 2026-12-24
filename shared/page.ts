import { type Html, html } from './html.ts';
import { github, linkedin, sourceCode } from './links.ts';
import { wordmark } from './steel/wordmark.ts';

export type Page = {
  readonly title: string;
  readonly description: string;
  readonly main: Html;
  readonly scripts?: readonly string[];
};

export const renderPage = ({ title, description, main, scripts = [] }: Page): string =>
  html`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="preload" href="/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/site.css">${scripts.map(
      (name) => html`
    <script type="module" src="/scripts/${name}.js"></script>`,
    )}
  </head>
  <body>
    <header class="site-header">
      <a class="site-mark" href="/" aria-label="Home">${wordmark('cs')}</a>
      <nav aria-label="Main">
        <a href="/#about">About</a>
        <a href="/#experience">Work</a>
        <a href="/#family">Family</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>
    <main>${main}</main>
    <footer class="site-footer night">
      <nav aria-label="Elsewhere">
        <a href="/contact">Contact</a>
        <a href="${linkedin}">LinkedIn</a>
        <a href="${github}">GitHub</a>
        <a href="${sourceCode}">How this site is built</a>
      </nav>
      <p class="caption">© 2026 Chris Savoia</p>
    </footer>
  </body>
</html>
`.markup;
