import { type Html, html } from '../html.ts';
import { opener, switchesWith } from '../settings/view.ts';

const arrow = (side: 'before' | 'after', shape: string): Html => ({
  markup: `<button type="button" class="${side}" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 8 14"><path d="${shape}"/></svg></button>`,
});

export type Topics = { readonly label: string; readonly names: readonly string[] };

const bar = ({ label, names }: Topics): Html => html`
        <div class="topics bar" role="group" aria-label="${label}">
          <p>${['All', ...names].map(
            (topic) => html`
            <button type="button" class="pill" data-topic="${topic}" aria-pressed="${String(topic === 'All')}">${topic}</button>`,
          )}
          </p>
          ${arrow('before', 'M7 1 1 7l6 6')}
          ${arrow('after', 'm1 1 6 6-6 6')}
        </div>`;

type Finder = {
  readonly topics?: Topics | undefined;
  readonly last?: Html | undefined;
  readonly path?: Html | undefined;
};

export const finder = ({ topics, last, path }: Finder): Html => html`
      <search class="find" hidden${path ? { markup: ' data-compact' } : ''}>
        <div class="words">
          <input class="bar" type="search" aria-label="Search" placeholder="Search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
          <button type="button" aria-label="Clear search" hidden><svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12"/></svg></button>
          ${opener}${path ?? ''}
        </div>
        <div class="settings" id="settings">${topics ? bar(topics) : ''}${switchesWith(last ?? '')}
        </div>
      </search>`;
