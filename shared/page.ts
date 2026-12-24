import { type Html, html } from './html.ts';
import { github, linkedin, sourceCode } from './links.ts';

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
    <meta name="color-scheme" content="light dark">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="preload" href="/fonts/saira-expanded.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/saira.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/site.css">${scripts.map(
      (name) => html`
    <script type="module" src="/scripts/${name}.js"></script>`,
    )}
  </head>
  <body>
    <header class="site-header">
      <a href="/">Chris Savoia</a>
      <nav aria-label="Main">
        <a href="/#work" data-theme="robots">Work</a>
        <a href="/#websites" data-theme="websites">Websites</a>
        <a href="/#ai" data-theme="ai">AI</a>
        <a href="/#space" data-theme="space">Space</a>
        <a href="/map" data-theme="places">Map</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>
    <main>${main}</main>
    <footer class="site-footer">
      <p>© 2026 Chris Savoia</p>
      <nav aria-label="Elsewhere">
        <a href="${github}">GitHub</a>
        <a href="${linkedin}">LinkedIn</a>
        <a href="${sourceCode}">How this site is built</a>
      </nav>
    </footer>
  </body>
</html>
`.markup;
