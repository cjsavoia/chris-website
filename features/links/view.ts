import { desc } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { link } from './tables.ts';

const newestFirst = await database.select().from(link).orderBy(desc(link.added));

const siteName = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

export const links: Html = html`
      <div class="arm" hidden>
        <canvas aria-hidden="true"></canvas>
        <canvas aria-hidden="true"></canvas>
        <button type="button">Drawing</button>
      </div>
      <h1>Chris Savoia</h1>
      <ol class="links">${newestFirst.map(
        ({ title, url }) => html`
        <li><a href="${url}">${title} <small>${siteName(url)}</small></a></li>`,
      )}
      </ol>
      <footer>
        <p>Robot: UR10g-1750. © 2023 Universal Robots A/S. Use hereof is subject to Universal Robots A/S’ <a href="/models/LICENSE.txt">Terms and Conditions for Use of Graphical Documentation</a>.</p>
      </footer>
    `;
