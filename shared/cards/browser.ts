import { sendTypingTo } from '../find/typing.ts';
import { calm, mouse } from '../media.ts';
import { must } from '../must.ts';
import type { Arm, Wish } from '../robot/arm.ts';
import { type Etching, loadEtching } from '../robot/etching.ts';
import { startRobot } from '../robot/robot.ts';
import { canStart, roomOnScreen } from '../robot/room.ts';
import { type Choice, chosen, usual } from '../settings/switches.ts';
import { createDelivery } from './delivery.ts';
import { enableFinding } from './find.ts';
import { enableHandle } from './handle.ts';
import { createNext } from './next.ts';
import { pullExport } from './pull.ts';
import { createSweep } from './sweep.ts';

const readingLine = 0.5;
const scrollPause = 260;

const list = must(document, '.cards', HTMLElement);
const search = must(document, '.find', HTMLElement);
const handle = must(document, '.handle', HTMLElement);
const items = [...list.querySelectorAll('li')];

const etchings = new Map<HTMLElement, Etching>();
let picked: HTMLElement | undefined;
let choice: Choice = usual;
let scrolledAt = Number.NEGATIVE_INFINITY;
let handleSpot: () => Wish['handle'] = () => undefined;
let arm: Arm | undefined;

const pick = (item: HTMLElement | undefined) => {
  picked?.removeAttribute('data-picked');
  item?.setAttribute('data-picked', '');
  picked = item;
  arm?.wake();
};

const drawAgain = (item: HTMLElement | undefined) => {
  const etching = item && etchings.get(item);
  if (etching && canStart(roomOnScreen(), etching)) {
    etching.clear();
  }
  pick(item);
};

const distanceFromEye = (item: HTMLElement): number => {
  const { top, height } = item.getBoundingClientRect();
  return Math.round(Math.abs(top + height / 2 - innerHeight * readingLine));
};

const nearestOf = (shown: readonly HTMLElement[]): HTMLElement | undefined => {
  const distances = shown.map(distanceFromEye);
  return shown[distances.indexOf(Math.min(...distances))];
};

const hovered = () => (mouse.matches ? items.find((item) => item.matches(':hover')) : undefined);

const focused = () => items.find((item) => item.matches(':focus-within'));

const pickNearest = () => {
  pick(hovered() ?? nearestOf(items.filter((item) => !item.hidden)));
};

const etchingOf = (item: HTMLElement | undefined) => item && etchings.get(item);
const shownEtchings = () => items.flatMap((item) => (item.hidden ? [] : (etchingOf(item) ?? [])));
const sweep = createSweep(shownEtchings, () => etchingOf(picked));
const deliver = createDelivery(shownEtchings, () => etchingOf(hovered() ?? focused()));
const nextInList = createNext(deliver, shownEtchings, () => etchingOf(picked));
const isSweeping = () =>
  choice.layout === 'grid' && choice.tool === 'laser' && !(sweep.isDone() && hovered());

const nextDrawing = () => {
  if (choice.layout === 'list') {
    return nextInList();
  }
  return choice.tool === 'gripper' ? deliver() : { next: undefined, hurry: 1 };
};

const interest = () => {
  const { next, hurry } = nextDrawing();
  return {
    hurry,
    picked: isSweeping() ? sweep : (next ?? etchingOf(picked)),
    handle: performance.now() - scrolledAt < scrollPause ? handleSpot() : undefined,
  };
};

const enableDrawing = async (item: HTMLElement) => {
  const holder = must(item, '.drawing', HTMLButtonElement);
  const etching = await loadEtching(holder);
  if (etching) {
    etchings.set(item, etching);
    holder.disabled = false;
    holder.addEventListener('click', () => drawAgain(item));
  }
};

const layOut = () => {
  const isGrid = choice.layout === 'grid';
  const isFinished = isGrid && choice.tool === 'gripper' && calm.matches;
  for (const [item, { finish, clear }] of etchings) {
    must(item, '.drawing', HTMLButtonElement).inert = isGrid;
    (isFinished ? finish : clear)();
  }
};

const switchTo = (wanted: Choice, before: Choice) => {
  choice = wanted;
  if (before.layout !== wanted.layout) {
    layOut();
    picked?.scrollIntoView({ block: 'center', behavior: 'instant' });
    pickNearest();
  } else if (before.tool !== wanted.tool && wanted.layout === 'grid') {
    layOut();
  } else if (before.tool !== wanted.tool) {
    drawAgain(picked);
  }
  arm?.wake();
};

const followVisitor = () => {
  addEventListener(
    'scroll',
    () => {
      scrolledAt = performance.now();
      pickNearest();
    },
    { passive: true },
  );
  for (const item of items) {
    item.addEventListener('focusin', () => pick(item));
    item.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse') {
        pick(item);
      }
    });
  }
};

pullExport(search);
sendTypingTo(enableFinding(search, list, pickNearest));
arm = await startRobot(interest, switchTo);
if (arm) {
  await Promise.all(items.map(enableDrawing));
  handleSpot = enableHandle(handle);
  switchTo(chosen(), usual);
  pickNearest();
  followVisitor();
}
