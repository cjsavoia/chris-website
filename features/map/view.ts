import { asc, desc, sql } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { heading } from '../../shared/find/heading.ts';
import { finder } from '../../shared/find/view.ts';
import { type Html, html } from '../../shared/html.ts';
import { area, kinds, place } from './tables.ts';

type Place = typeof place.$inferSelect;
type Area = typeof area.$inferSelect;

const oneOf: Record<Place['kind'], string> = {
  Food: 'Food',
  Drinks: 'Drinks',
  Sights: 'Sight',
  Towns: 'Town',
  Stays: 'Stay',
  Shops: 'Shop',
  Travel: 'Travel',
  Work: 'Work',
};

const count = sql`(select count(*) from ${place} where ${place.area} = ${area.name})`;
const areas = await database.select().from(area).orderBy(desc(count), asc(area.name));
const places = await database
  .select()
  .from(place)
  .orderBy(sql`${place.note} is null`, asc(place.kind), asc(place.name));

const anchor = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[^\p{Letter} ]/gu, '')
    .replaceAll(' ', '-')
    .toLowerCase();

const onGoogleMaps = ({ name, area: within, town }: Place): string => {
  const words = [...new Set([name, town ?? within])].join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(words)}`;
};

const placeItem = (one: Place): Html => {
  const { name, kind, town, cuisine, note, closed, latitude, longitude } = one;
  const facts = [cuisine ?? oneOf[kind], town, closed ? 'Closed for good' : undefined];
  return html`
              <li data-kind="${kind}" data-at="${`${longitude},${latitude}`}">
                <a href="${onGoogleMaps(one)}" target="_blank" rel="noopener">${name}</a>
                <small>${facts.filter(Boolean).join(' · ')}</small>${
                  note
                    ? html`
                <p>${note}</p>`
                    : ''
                }
              </li>`;
};

const areaItem = ({ name, within }: Area): Html => {
  const inside = places.filter((one) => one.area === name);
  return html`
        <li id="${anchor(name)}">
          <details>
            <summary>
              <h2>${name}</h2>
              <small>${within} · <span>${String(inside.length)}</span></small>
            </summary>
            <ul>${inside.map(placeItem)}
            </ul>
          </details>
        </li>`;
};

export const map: Html = html`
      <header class="top">${heading('Map', 'Places work and curiosity have taken me.')}${finder('Kinds', kinds)}
      </header>
      <div class="map">
        <div class="globe" hidden>
          <canvas aria-hidden="true"></canvas>
          <div class="bar" role="group" aria-label="Zoom">
            <button type="button" class="pill" aria-label="Zoom out"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10"/></svg></button>
            <button type="button" class="pill" aria-label="Zoom in"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M7 2v10"/></svg></button>
          </div>
        </div>
        <ol class="areas">${areas.map(areaItem)}
        </ol>
      </div>
      <p class="found" role="status"></p>
      <p class="credit"><small>Kinds of food and drink © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> and <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a>.</small></p>
    `;
