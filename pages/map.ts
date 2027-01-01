import { fileOf } from '../features/map/file.ts';
import { filePath, neighborhoodsPath } from '../features/map/file-path.ts';
import { type Group, groups, neighborhoods } from '../features/map/groups.ts';
import { pictureOf } from '../features/map/picture.ts';
import { mapOf } from '../features/map/view.ts';
import { addressOf, countOf } from '../features/map/words.ts';
import type { Page } from '../shared/page.ts';

const shared = { robot: true, hasOwnHeading: true, scripts: ['map'] } as const;

const [first] = groups;
if (!first) {
  throw new Error('The map has no places.');
}

export const page: Page = {
  ...shared,
  title: 'Map · Chris Savoia',
  description: 'A map of the places work and curiosity have taken Chris Savoia.',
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
  title: `${group.name} · Map by Chris Savoia`,
  description: `${countOf(group.places.length)} in ${group.name} that Chris Savoia has been to.`,
  main: mapOf(group, group),
  file: { path: filePath(group.name), content: fileOf(group) },
  picture: pictureOf(group.name),
});

export const under: ReadonlyMap<string, Page> = new Map(
  groups.map((group) => [addressOf(group.name), pageOf(group)]),
);
