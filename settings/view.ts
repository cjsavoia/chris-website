import { type Html, html } from '../shared/html.ts';
import type { Choice, Settings, Slider } from './settings.ts';

const choiceView = (id: string, { name, options }: Choice): Html => html`
        <span id="${id}">${name}</span>
        <div class="bar" role="radiogroup" aria-labelledby="${id}">${options.map(
          ({ value, name: label, face }, index) => html`
          <label class="pill" title="${label}"><input type="radio" name="${id}" value="${value}" aria-label="${label}"${index === 0 ? { markup: ' checked' } : ''}>${face}</label>`,
        )}
        </div>`;

const sliderView = (id: string, { name, from, to, step, usual }: Slider): Html => html`
        <label for="${id}">${name}</label>
        <div class="bar slide"><input type="range" id="${id}" name="${id}" min="${String(from)}" max="${String(to)}" value="${String(usual)}" step="${String(step)}"></div>`;

export const switchesFor = (settings: Settings, last: Html | string = ''): Html => html`
          <div class="switches">${Object.entries(settings).map(([id, setting]) =>
            setting.kind === 'choice' ? choiceView(id, setting) : sliderView(id, setting),
          )}${last}
          </div>`;
