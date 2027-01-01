import { enableFinder, type Wanted } from '../../shared/find/finder.ts';
import { sendTypingTo } from '../../shared/find/typing.ts';
import { small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import type { Arm } from '../../shared/robot/arm.ts';
import { startRobot } from '../../shared/robot/robot.ts';
import { chosen } from '../../shared/settings/switches.ts';
import { burnOnto } from './burning.ts';
import { createGlobe, type Globe, type Label } from './globe/globe.ts';
import { loadWorld } from './globe/world.ts';
import { type Area, countOf, isShown, type Place, readAreas, showMatches } from './listing.ts';

const zoomStep = 2;
const spreadOut = 45;

const list = must(document, '.areas', HTMLElement);
const stage = must(document, '.globe', HTMLElement);
const canvas = must(stage, 'canvas', HTMLCanvasElement);
const found = must(document, '.found', HTMLElement);
const areas = readAreas(list);

let globe: Globe | undefined;
let arm: Arm | undefined;
let area: Area | undefined;
let picked: Place | undefined;
let isSearching = false;

const placesIn = (one: Area): readonly Place[] => one.places.filter(isShown);
const areaFirst = (): readonly Area[] =>
  [...(area ? [area] : []), ...areas.filter((one) => one !== area)].filter(isShown);
const places = (): readonly Place[] => areaFirst().flatMap(placesIn);

const labels = (radius: number): readonly Label<Area | Place>[] => {
  const named = (place: Place): Label<Area | Place> => ({
    text: place.name,
    at: place.at,
    strong: place === picked || place.area === area,
    target: place,
  });
  return [
    ...(picked ? [named(picked)] : []),
    ...areaFirst().flatMap((one): readonly Label<Area | Place>[] =>
      one.reach * radius > spreadOut
        ? placesIn(one)
            .filter((place) => place !== picked)
            .map(named)
        : [{ text: one.name, at: one.at, strong: true, target: one }],
    ),
  ];
};

const burning = burnOnto(
  canvas,
  () => globe,
  () => places().map(({ at }) => at),
);

const redraw = () => {
  if (arm && chosen().tool === 'laser') {
    burning.clear();
  } else {
    burning.finish();
  }
  arm?.wake();
};

const pick = (place: Place | undefined) => {
  picked?.item.removeAttribute('data-picked');
  place?.item.setAttribute('data-picked', '');
  picked = place;
  globe?.repaint();
};

const openOnly = (wanted: Area | undefined) => {
  for (const { details } of areas) {
    details.open = details === wanted?.details;
  }
};

const choose = (wanted: Area | undefined) => {
  area = wanted;
  pick(undefined);
  if (!isSearching) {
    openOnly(wanted);
  }
  history.replaceState(
    null,
    '',
    wanted ? `#${wanted.item.id}` : location.pathname + location.search,
  );
  globe?.show(wanted ? placesIn(wanted).map(({ at }) => at) : []);
  redraw();
};

const chooseOnGlobe = (target: Area | Place | undefined) => {
  if (!target) {
    pick(undefined);
  } else if ('area' in target) {
    pick(target);
    if (!small.matches) {
      target.item.scrollIntoView({ block: 'nearest' });
    }
  } else {
    list.prepend(target.item);
    choose(target);
    target.details.open = true;
    if (!small.matches) {
      target.item.scrollIntoView({ block: 'nearest' });
    }
  }
};

const find = (wanted: Wanted) => {
  const matches = showMatches(areas, wanted);
  const wasSearching = isSearching;
  isSearching = wanted.words.length > 0;
  found.toggleAttribute('data-none', matches.length === 0);
  found.textContent = countOf(matches.length);
  pick(undefined);
  if (isSearching) {
    area = undefined;
    globe?.show(matches.map(({ at }) => at));
  } else if (wasSearching) {
    choose(undefined);
  }
  redraw();
};

for (const one of areas) {
  must(one.item, 'summary', HTMLElement).addEventListener('click', (event) => {
    event.preventDefault();
    const isOpen = one.details.open;
    const { top } = one.item.getBoundingClientRect();
    choose(isOpen ? undefined : one);
    one.details.open = !isOpen;
    scrollBy({ top: one.item.getBoundingClientRect().top - top, behavior: 'instant' });
  });
  for (const place of one.places) {
    place.item.addEventListener('focusin', () => pick(place));
    place.item.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse') {
        pick(place);
      }
    });
  }
}

const { input } = enableFinder(must(document, '.find', HTMLElement), 'kind', {
  change: find,
  enter: () => list.querySelector<HTMLElement>('li:not([hidden]) summary')?.focus(),
});
sendTypingTo(input);

const openLinkedArea = () => {
  const linked = areas.find(({ item }) => `#${item.id}` === location.hash);
  if (linked) {
    list.prepend(linked.item);
    choose(linked);
    scrollTo({ top: 0, behavior: 'instant' });
  }
};

const world = await loadWorld('/images/world.svg');
const pen = canvas.getContext('2d');
if (world && pen) {
  stage.hidden = false;
  globe = createGlobe({
    canvas,
    pen,
    world,
    labels,
    pins: () =>
      places().map((place) => ({
        at: place.at,
        isLit: place.area === area,
        isPicked: place === picked,
      })),
    burnt: burning.burnt,
    choose: chooseOnGlobe,
    moved: () => arm?.wake(),
  });
  const [out, closer] = stage.querySelectorAll('button');
  out?.addEventListener('click', () => globe?.zoom(1 / zoomStep));
  closer?.addEventListener('click', () => globe?.zoom(zoomStep));
  const { fit } = globe;
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(canvas);
}
openLinkedArea();
addEventListener('hashchange', openLinkedArea);

if (globe) {
  const turning = globe;
  arm = await startRobot(
    () => ({ picked: burning, handle: turning.isMoving() ? turning.rim() : undefined, hurry: 1 }),
    redraw,
  );
  redraw();
}
