import { readAddress } from '../../settings/address.ts';
import { small } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import { coveredBy } from './covering.ts';
import { startEarth } from './earth.ts';
import { kindIn } from './kinds.ts';
import { aim, arrive, card, choose, finder, go, open, openLinked } from './moves.ts';
import { now } from './now.ts';
import { building, canvas, list, listing, opening, point, towers } from './parts.ts';
import { enableSharing } from './share.ts';
import type { Target } from './towers.ts';
import {
  everywhere,
  followLinks,
  leavePlace,
  onMouseOver,
  openOnClick,
  setHash,
} from './visits.ts';
import { enableParts } from './world-parts.ts';

const stage = must(document, '.globe', HTMLElement);
const header = must(document, '.chosen', HTMLElement);

const openOnGlobe = (target: Target | undefined) => {
  if (!target) {
    if (now.picked) {
      leavePlace(card.close);
    }
  } else if ('area' in target) {
    open(target);
    if (!small.matches) {
      target.item.scrollIntoView({ block: 'nearest' });
    }
  } else {
    go(target.path);
  }
};

history.scrollRestoration = 'manual';
const linked = location.hash;
if (now.choice) {
  opening.end();
}
choose(now.choice);
finder.name(now.choice?.name ?? '', kindIn(now.choice, readAddress('kind')));
setHash(linked);
openLinked();
addEventListener('hashchange', openLinked);
followLinks(go, arrive);
enableParts(list);
enableSharing(must(header, 'button', HTMLButtonElement));
for (const place of listing.areas.flatMap(({ places }) => places)) {
  const { item } = place;
  openOnClick(item, () => (place === now.picked ? leavePlace(card.close) : open(place)));
  onMouseOver(item, (isOver) => point(isOver ? place : undefined));
}

now.globe = await startEarth(stage, {
  towers,
  building,
  isPhone: () => small.matches,
  covered: () => coveredBy(canvas, now.picked?.item),
  choose: openOnGlobe,
  moved: opening.wake,
  out: () => {
    if (!now.choice) {
      return false;
    }
    go(everywhere);
    return true;
  },
});
if (now.globe) {
  aim();
  await opening.start(now.globe);
}
