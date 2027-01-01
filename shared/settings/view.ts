import { switchesFor } from '../../settings/view.ts';
import { type Html, html } from '../html.ts';
import { settings } from './settings.ts';

export const opener: Html = html`<button type="button" class="opener" aria-label="Settings" aria-expanded="false" aria-controls="settings"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h9m5 0h2M2 14h2m5 0h9"/><circle cx="13.5" cy="6" r="2.25"/><circle cx="6.5" cy="14" r="2.25"/></svg></button>`;

export const switchesWith = (last: Html | string): Html => switchesFor(settings, last);

export const look: Html = html`
      <div class="look" hidden>
        ${opener}
        <div class="settings" id="settings">${switchesWith('')}
        </div>
      </div>`;
