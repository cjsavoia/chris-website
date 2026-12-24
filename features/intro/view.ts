import { type Html, html } from '../../shared/html.ts';
import { steelTitle } from '../../shared/steel/view.ts';
import { robot } from './robot.ts';
import { starship } from './starship.ts';

export const intro: Html = steelTitle('Chris Savoia', html`${starship}${robot}`);
