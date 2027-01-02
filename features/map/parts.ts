import { must } from '../../shared/must.ts';
import { buildOnto } from './building.ts';
import { createPills } from './kinds.ts';
import type { Place } from './listing.ts';
import { loadListing } from './load-listing.ts';
import { createMemory } from './memory.ts';
import { now } from './now.ts';
import { createOpening } from './opening.ts';
import { towersFor } from './towers.ts';
import { everywhere } from './visits.ts';

export const list = must(document, '.areas', HTMLElement);
export const search = must(document, '.find', HTMLElement);
export const canvas = must(document, '.globe canvas', HTMLCanvasElement);
export const input = must(search, 'input', HTMLInputElement);
export const path = must(search, '.steps', HTMLElement);

export const listing = await loadListing(list, everywhere);
export const showPills = createPills(must(search, '.topics', HTMLElement), listing.areas);
export const memory = createMemory(() => now.globe);

export const towers = () => towersFor(listing, now.choice, now.picked, now.pointed);
export const building = buildOnto(canvas, () => now.globe, towers);
export const opening = createOpening(building);

export const point = (place: Place | undefined) => {
  now.pointed = place;
  now.globe?.repaint();
};
