import { readAddress } from '../../settings/address.ts';
import { enableFinder, type Wanted } from '../../shared/find/finder.ts';
import { sendTypingTo } from '../../shared/find/typing.ts';
import { small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import type { Arm } from '../../shared/robot/arm.ts';
import { startRobot } from '../../shared/robot/robot.ts';
import { chosen } from '../../shared/settings/switches.ts';
import { buildOnto } from './building.ts';
import { createCard } from './card.ts';
import { type Choice, choiceAt } from './choice.ts';
import { startEarth } from './earth.ts';
import type { Globe } from './globe/globe.ts';
import { fillHeader } from './header.ts';
import { createPills, kindIn } from './kinds.ts';
import { isShown, type Place, showMatches } from './listing.ts';
import { loadListing } from './load-listing.ts';
import { enableShareMenu } from './share.ts';
import { type Target, towersFor } from './towers.ts';
import { everywhere, followLinks, openOnClick, setHash, visit } from './visits.ts';
import { countOf, slugOf } from './words.ts';

const list = must(document, '.areas', HTMLElement);
const search = must(document, '.find', HTMLElement);
const stage = must(document, '.globe', HTMLElement);
const header = must(document, '.chosen', HTMLElement);
const found = must(document, '.found', HTMLElement);
const input = must(search, 'input', HTMLInputElement);

const listing = await loadListing(list, everywhere);
const showPills = createPills(must(search, '.topics', HTMLElement), listing.areas);

let wanted: Wanted = { words: [], topic: undefined };
let choice: Choice | undefined;
let picked: Place | undefined;
let pointed: Place | undefined;
let globe: Globe | undefined;
let arm: Arm | undefined;

const isCity = () => choice?.areas.length === 1;
const towers = () => towersFor(listing, choice, pointed ?? picked);
const building = buildOnto(must(stage, 'canvas', HTMLCanvasElement), () => globe, towers);

const redraw = () => {
  if (arm && chosen().tool === 'laser') {
    building.clear();
  } else {
    building.finish();
  }
  arm?.wake();
};

const card = createCard(must(document, '.map', HTMLElement), () => {
  picked = undefined;
  setHash('');
  globe?.repaint();
});

const covered = () => {
  if (!(picked && small.matches)) {
    return 0;
  }
  const { bottom } = must(stage, 'canvas', HTMLCanvasElement).getBoundingClientRect();
  return Math.max(bottom + scrollY - picked.item.getBoundingClientRect().top, 0);
};

const pick = (place: Place) => {
  card.open(place);
  picked = place;
  if (small.matches) {
    scrollTo({ top: 0 });
  }
  globe?.focus(place.at);
  if (isCity()) {
    setHash(`#${slugOf(place.name)}`);
  }
  globe?.repaint();
};

const point = (place: Place | undefined) => {
  pointed = place;
  globe?.repaint();
};

const showOnGlobe = () => {
  const isSearch = wanted.words.length > 0;
  const areas = choice?.areas ?? (isSearch ? listing.areas : []);
  const shown = areas.flatMap(({ places }) => places.filter(isShown));
  globe?.show(
    shown.map(({ at }) => at),
    !isCity(),
  );
};

const refresh = () => {
  const matches = showMatches(listing, choice?.areas, wanted);
  found.toggleAttribute('data-none', matches.length === 0);
  found.textContent = matches.length === 0 ? 'Nothing matches.' : countOf(matches.length);
  fillHeader(header, choice);
  list.dataset.shows = choice ? (isCity() ? 'city' : 'country') : 'everywhere';
  showOnGlobe();
  redraw();
};

const choose = (next: Choice | undefined) => {
  card.close();
  pointed = undefined;
  choice = next;
  document.title = next ? `${next.name} · Map by Chris Savoia` : 'Map · Chris Savoia';
  showPills(next);
};

const find = (next: Wanted) => {
  wanted = next;
  card.close();
  if (choice && input.value !== choice.name) {
    choose(undefined);
    visit(everywhere);
  }
  refresh();
};

choice = choiceAt(location.pathname, listing);
input.value = choice?.name ?? '';
const finder = enableFinder(search, 'kind', {
  change: find,
  enter: () => {
    input.blur();
    list.querySelector<HTMLElement>('li:not([hidden]) > a')?.click();
  },
  hint: 'Where are you going?',
});
sendTypingTo(input);

const go = (path: string) => {
  const next = choiceAt(path, listing);
  choose(next);
  finder.name(next?.name ?? '', kindIn(next, readAddress('kind')));
  scrollTo({ top: 0, behavior: 'instant' });
};

const openLinked = () => {
  const place = choice?.areas
    .flatMap(({ places }) => places)
    .find(({ name }) => `#${slugOf(name)}` === decodeURIComponent(location.hash));
  if (place && isCity()) {
    place.item.parentElement?.prepend(place.item);
    pick(place);
  }
};

const openOnGlobe = (target: Target | undefined) => {
  if (!target) {
    card.close();
  } else if ('area' in target) {
    pick(target);
    if (!small.matches) {
      target.item.scrollIntoView({ block: 'nearest' });
    }
  } else {
    visit(target.path);
    go(target.path);
  }
};

const linked = location.hash;
choose(choice);
finder.name(choice?.name ?? '', kindIn(choice, readAddress('kind')));
setHash(linked);
openLinked();
addEventListener('hashchange', openLinked);
followLinks(go);
enableShareMenu(must(header, 'details', HTMLDetailsElement));
for (const place of listing.areas.flatMap(({ places }) => places)) {
  const { item } = place;
  openOnClick(item, () => (place === picked ? card.close() : pick(place)));
  item.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType === 'mouse') {
      point(place);
    }
  });
  item.addEventListener('pointerleave', () => point(undefined));
}

globe = await startEarth(stage, {
  towers,
  building,
  isPhone: () => small.matches,
  covered,
  choose: openOnGlobe,
  moved: () => arm?.wake(),
});
if (globe) {
  const earth = globe;
  showOnGlobe();
  arm = await startRobot(
    () => ({ picked: building, handle: earth.isMoving() ? earth.rim() : undefined, hurry: 1 }),
    redraw,
  );
  redraw();
}
