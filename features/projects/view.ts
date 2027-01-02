import { cardsPage } from '../../shared/cards/view.ts';
import { database } from '../../shared/database/database.ts';
import type { Html } from '../../shared/html.ts';
import { website } from './tables.ts';

const websites = await database.select().from(website).orderBy(website.place);

export const projects: Html = cardsPage({
  name: 'Projects',
  subtitle: 'Websites I built for family and friends.',
  noun: 'website',
  cards: websites.map(({ name, ...rest }) => ({ title: name, ...rest })),
});
