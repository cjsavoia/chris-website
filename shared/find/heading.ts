import { type Html, html } from '../html.ts';

export const heading = (name: string, subtitle: string): Html => html`
        <h1>${name} <small>by <a href="/">Chris Savoia</a></small></h1>
        <p>${subtitle}</p>`;
