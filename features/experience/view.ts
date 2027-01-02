import { database } from '../../shared/database/database.ts';
import { type Html, html } from '../../shared/html.ts';
import { organization, role } from './tables.ts';

type Organization = typeof organization.$inferSelect;
type Role = typeof role.$inferSelect;

const organizations = await database.select().from(organization).orderBy(organization.position);
const roles = await database.select().from(role).orderBy(role.position);

const thisYear = new Date().getFullYear();
const firstYear = Math.min(...organizations.map(({ joined }) => joined ?? thisYear));

const yearsOf = ({ started, ended }: Role): string => {
  if (started === null || started === ended) {
    return String(ended);
  }
  return ended === null ? `Since ${started}` : `${started} to ${ended}`;
};

const place = (year: number): string =>
  `${(((year - firstYear) / (thisYear - firstYear)) * 100).toFixed(1)}%`;

const track = ({ joined, departed }: Organization): Html => html`
            <svg class="track" aria-hidden="true"><line x2="100%"/><line x1="${place(joined ?? departed ?? thisYear)}" x2="${place(departed ?? thisYear)}"/></svg>`;

const titlesAt = (name: string): readonly Html[] => {
  const held = roles.filter((entry) => entry.organization === name);
  return [...new Set(held.map(yearsOf))].map((years) => {
    const titles = held.filter((entry) => yearsOf(entry) === years);
    return html`
              <div class="years"><dt>${years}</dt>${titles.map(({ title }) => html`<dd>${title}</dd>`)}</div>`;
  });
};

const nameOf = ({ name, link }: Organization): string | Html =>
  link
    ? html`<a href="${link}" target="_blank" rel="noopener" aria-describedby="new-tab">${name}</a>`
    : name;

export const experience: Html = html`
      <h1>Experience</h1>
      <p class="belief">I want a future where people learn to work with robots, not like robots.</p>
      <p class="scale" aria-hidden="true"><span>${String(firstYear)}</span><span>Now</span></p>
      <ol class="jobs">${organizations.map(
        (entry) => html`
        <li>
          <div class="job">${track(entry)}
            <h2>${nameOf(entry)}</h2>
            <dl>${titlesAt(entry.name)}
            </dl>
          </div>
          <div class="drawing"><img src="/images/${entry.drawing}.svg" alt="" width="400" height="300"></div>
        </li>`,
      )}
      </ol>
      <p id="new-tab" hidden>Opens in a new tab</p>
    `;
