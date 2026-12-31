import { must } from '../../shared/must.ts';
import { type Arm, createArm, type Wish } from './arm/arm.ts';
import { type Etching, loadEtching } from './etching.ts';
import { enableFinding } from './find.ts';
import { enableHandle } from './handle.ts';
import { calm, mouse, small } from './media.ts';
import type { Choice } from './opening.ts';
import { enableSwitches } from './switches.ts';
import { sendTypingTo } from './typing.ts';

const readingLine = 0.5;
const scrollPause = 260;

const stage = must(document, '.arm', HTMLElement);
const picture = must(stage, 'canvas', HTMLCanvasElement);
const beam = must(stage, 'svg', SVGElement);
const list = must(document, '.picks', HTMLElement);
const search = must(document, '.find', HTMLElement);
const switches = must(document, '.switches', HTMLElement);
const handle = must(document, '.handle', HTMLElement);
const items = [...list.querySelectorAll('li')];

const etchings = new Map<HTMLElement, Etching>();
let picked: HTMLElement | undefined;
let choice: Choice = { tool: 'gripper', style: 'scan' };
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
  if (item) {
    etchings.get(item)?.clear();
  }
  pick(item);
};

const distanceFromEye = (item: HTMLElement): number => {
  const { top, height } = item.getBoundingClientRect();
  return Math.abs(top + height / 2 - innerHeight * readingLine);
};

const nearestOf = (shown: readonly HTMLElement[]): HTMLElement | undefined => {
  const distances = shown.map(distanceFromEye);
  return shown[distances.indexOf(Math.min(...distances))];
};

const pickNearest = () => {
  const hovered = mouse.matches && items.find((item) => item.matches(':hover'));
  pick(hovered || nearestOf(items.filter((item) => !item.hidden)));
};

const wish = (): Wish => ({
  ...choice,
  calm: calm.matches,
  small: small.matches,
  picked: picked && etchings.get(picked),
  handle: performance.now() - scrolledAt < scrollPause ? handleSpot() : undefined,
});

const enableDrawing = async (item: HTMLElement) => {
  const holder = must(item, '.drawing', HTMLButtonElement);
  const etching = await loadEtching(holder);
  if (etching) {
    etchings.set(item, etching);
    holder.disabled = false;
    holder.addEventListener('click', () => drawAgain(item));
  }
};

const switchTo = (chosen: Choice) => {
  const isNewTool = choice.tool !== chosen.tool;
  choice = chosen;
  if (isNewTool) {
    drawAgain(picked);
  }
  arm?.wake();
};

const followVisitor = ({ fit, wake }: Arm) => {
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(fit).observe(picture);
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

sendTypingTo(enableFinding(search, list, pickNearest));
stage.hidden = false;
arm = await createArm({ picture, beam, wish });
if (arm) {
  await Promise.all(items.map(enableDrawing));
  handleSpot = enableHandle(handle);
  enableSwitches(switches, switchTo);
  pickNearest();
  followVisitor(arm);
} else {
  stage.hidden = true;
  switches.remove();
}
