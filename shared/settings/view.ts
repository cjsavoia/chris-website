import { type Html, html } from '../html.ts';

type Option = { readonly value: string; readonly name: string; readonly face: string | Html };

const icon = (shape: string): Html => ({
  markup: `<svg viewBox="0 0 20 20" aria-hidden="true">${shape}</svg>`,
});
const moon = icon('<path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5Z"/>');
const sun = icon(
  '<circle cx="10" cy="10" r="3.25"/><path d="M10 2v1.5m0 13V18M2 10h1.5m13 0H18M4.3 4.3l1.1 1.1m9.2 9.2 1.1 1.1m0-11.4-1.1 1.1m-9.2 9.2-1.1 1.1"/>',
);
const sliders = icon(
  '<path d="M2 6h9m5 0h2M2 14h2m5 0h9"/><circle cx="13.5" cy="6" r="2.25"/><circle cx="6.5" cy="14" r="2.25"/>',
);

const listed = icon('<path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01"/>');
const tiled = icon(
  '<rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/>',
);

const choice = (name: string, options: readonly Option[]): Html => {
  const id = name.toLowerCase();
  return html`
        <span id="${id}">${name}</span>
        <div class="bar" role="radiogroup" aria-labelledby="${id}">${options.map(
          ({ value, name: label, face }, index) => html`
          <label class="pill" title="${label}"><input type="radio" name="${id}" value="${value}" aria-label="${label}"${index === 0 ? { markup: ' checked' } : ''}>${face}</label>`,
        )}
        </div>`;
};

const layout = choice('Layout', [
  { value: 'list', name: 'List', face: listed },
  { value: 'grid', name: 'Grid', face: tiled },
]);
const tool = choice('Tool', [
  { value: 'gripper', name: 'Gripper', face: 'Gripper' },
  { value: 'laser', name: 'Laser', face: 'Laser' },
]);
const view = choice('View', [
  { value: 'dark', name: 'Scan, dark', face: moon },
  { value: 'light', name: 'Drawing, light', face: sun },
]);
const speed: Html = html`
        <label for="speed">Speed</label>
        <div class="bar slide"><input type="range" id="speed" name="speed" min="0" max="100" value="100" step="5"></div>`;
export const opener: Html = html`<button type="button" class="opener" aria-label="Settings" aria-expanded="false" aria-controls="settings">${sliders}</button>`;

export const switchesWith = (last: Html | string): Html => html`
          <div class="switches">${view}${layout}${tool}${speed}${last}
          </div>`;

export const look: Html = html`
      <div class="look" hidden>
        ${opener}
        <div class="settings" id="settings">${switchesWith('')}
        </div>
      </div>`;
