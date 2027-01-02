import { readAddress } from '../../settings/address.ts';
import { enableFinder, type Wanted } from '../../shared/find/finder.ts';
import { sendTypingTo } from '../../shared/find/typing.ts';
import { type Choice, choiceAt, placeAt } from './choice.ts';
import { aimAt } from './framing.ts';
import { kindIn } from './kinds.ts';
import { firstIn, type Place, showMatches } from './listing.ts';
import { now } from './now.ts';
import { input, list, listing, memory, opening, path, search, showPills } from './parts.ts';
import { card, pick, showTown } from './picking.ts';
import { markLeft, showResults } from './results.ts';
import { showSteps } from './steps.ts';
import {
  everywhere,
  leavePlace,
  rememberSearch,
  searchedBefore,
  setHash,
  visit,
  visitPlace,
} from './visits.ts';
import { slugOf } from './words.ts';

const isCity = () => now.choice?.areas.length === 1;
const isSearch = () => now.wanted.words.length > 0;

export const open = (place: Place) => {
  if (place.isTown) {
    showTown(place);
    return;
  }
  if (isCity()) {
    pick(place);
    visitPlace(`#${slugOf(place.name)}`);
  } else {
    go(place.area.path, `#${slugOf(place.name)}`);
  }
};

export const aim = () => {
  const areas = now.choice?.areas ?? (isSearch() ? listing.areas : []);
  aimAt(now.globe, areas, now.picked);
};

const refresh = () => {
  const matches = showMatches(listing, now.choice?.areas, now.wanted);
  showResults(now.choice, matches.length, now.wanted);
  aim();
  now.globe?.repaint();
};

export const choose = (next: Choice | undefined) => {
  card.close();
  now.pointed = undefined;
  now.choice = next;
  document.title = next ? `${next.name} · Map by Chris Savoia` : 'Map · Chris Savoia';
  showPills(next);
  showSteps(path, next, undefined);
};

let searchedFrom: string | undefined;
const cancel = (): boolean => {
  const isInCity = searchedFrom !== undefined;
  if (isInCity) {
    history.back();
  }
  return isInCity;
};

const find = (next: Wanted) => {
  const wasSearch = isSearch();
  if (!(now.choice || wasSearch) && next.words.length > 0) {
    memory.leave(everywhere);
  }
  now.wanted = next;
  if (isSearch()) {
    opening.end();
  }
  card.close();
  if (now.choice && input.value === '') {
    go(everywhere);
    return;
  }
  if (now.choice && input.value !== now.choice.name) {
    searchedFrom = now.choice.path;
    choose(undefined);
    visit(everywhere);
  }
  refresh();
  if (wasSearch && !(now.choice || isSearch())) {
    memory.comeBack(everywhere);
  }
};

now.choice = choiceAt(location.pathname, listing);
input.value = now.choice?.name ?? '';
export const finder = enableFinder(search, 'kind', {
  change: find,
  enter: () => {
    input.blur();
    firstIn(list)?.click();
  },
  cancel,
  hint: 'Where are you going?',
});
sendTypingTo(input);

const show = (address: string) => {
  const before = now.choice;
  const next = choiceAt(address, listing);
  const isUp = before && (!next || next.path === before.country?.path);
  if (!isUp) {
    memory.leave(before?.path ?? everywhere);
  }
  if (next) {
    opening.end();
  }
  searchedFrom = undefined;
  choose(next);
  finder.name(next?.name ?? '', kindIn(next, readAddress('kind')));
  if (isUp) {
    memory.comeBack(address);
  } else {
    scrollTo({ top: 0, behavior: 'instant' });
  }
  markLeft(listing, isUp ? before : undefined);
};

export const go = (address: string, hash = '') => {
  if (address === (now.choice?.path ?? everywhere) && now.picked) {
    leavePlace(card.close);
  } else {
    if (address !== (now.choice?.path ?? everywhere)) {
      if (isSearch()) {
        rememberSearch(input.value);
      }
      visit(address);
      show(address);
    }
    if (hash) {
      setHash(hash);
      openLinked();
    }
  }
};

export const openLinked = () => {
  const place = placeAt(location.hash, now.choice);
  if (place?.isTown) {
    showTown(place);
  } else if (place && place !== now.picked) {
    place.item.parentElement?.prepend(place.item);
    pick(place);
  }
};

export const arrive = () => {
  const { hash, pathname } = location;
  const searched = searchedBefore();
  if (pathname !== (now.choice?.path ?? everywhere)) {
    show(pathname);
    history.replaceState(history.state, '', pathname + location.search + hash);
  }
  if (hash) {
    openLinked();
  } else {
    card.close();
  }
  if (searched) {
    input.value = searched.query;
    input.dispatchEvent(new Event('input'));
    scrollTo({ top: searched.scroll, behavior: 'instant' });
  }
};
