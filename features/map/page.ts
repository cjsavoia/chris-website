import type { Page, Pages } from '../../shared/page.ts';
import { neighborhoodsPath } from './file-path.ts';
import { type Group, groups, neighborhoods } from './groups.ts';
import { pictureOf } from './picture.ts';
import { mapOf } from './view.ts';
import { addressOf, countOf, shortOf } from './words.ts';

const shared = { robot: true, hasOwnHeading: true, scripts: ['map'] } as const;

const [first] = groups;
if (!first) {
  throw new Error('The map has no places.');
}

const everywhere: Page = {
  ...shared,
  title: 'Map · Chris Savoia',
  description: 'A map of the places Chris Savoia tells friends about.',
  main: mapOf(first),
  menu: { name: 'Map', place: 4 },
  file: {
    path: neighborhoodsPath,
    content: JSON.stringify(
      neighborhoods.map(({ name, longitude, latitude }) => [name, longitude, latitude]),
    ),
  },
};

const pageOf = (group: Group): Page => ({
  ...shared,
  title: `${shortOf(group.name)} · Map by Chris Savoia`,
  description: `${countOf(group.places.length)} in ${group.name} that Chris Savoia has been to.`,
  main: mapOf(group, group),
  picture: pictureOf(group.name),
});

export const pages: Pages = new Map([
  ['/map', everywhere],
  ...groups.map((group) => [addressOf(group.name), pageOf(group)] as const),
]);
