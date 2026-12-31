import { type Arm, createArm, type Wish } from './arm/arm.ts';
import type { Style } from './arm/renderer.ts';
import type { Tool } from './arm/tools.ts';
import { type Etching, loadEtching } from './etching.ts';
import { enableFinding } from './find.ts';
import { enableHandle } from './handle.ts';

const small = matchMedia('(width < 60rem)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mouse = matchMedia('(hover: hover)');
const dark = matchMedia('(prefers-color-scheme: dark)');
const readingLine = 0.5;
const scrollPause = 260;

const stage = document.querySelector<HTMLElement>('.arm');
const picture = stage?.querySelector('canvas');
const beam = stage?.querySelector('svg');
const list = document.querySelector<HTMLElement>('.picks');
const search = document.querySelector<HTMLElement>('.find');
const switches = document.querySelector<HTMLElement>('.switches');
const handle = document.querySelector<HTMLElement>('.handle');
const items = [...document.querySelectorAll<HTMLElement>('.picks li')];

const etchings = new Map<HTMLElement, Etching>();
let picked: HTMLElement | undefined;
let tool: Tool = 'gripper';
let style: Style = 'drawing';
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

const pickNearest = () => {
  const [first, ...others] = items.filter((item) => !item.hidden);
  const hovered = mouse.matches && items.find((item) => item.matches(':hover'));
  pick(
    hovered ||
      (first &&
        others.reduce(
          (best, item) => (distanceFromEye(item) < distanceFromEye(best) ? item : best),
          first,
        )),
  );
};

const wish = (): Wish => ({
  tool,
  style,
  calm: calm.matches,
  small: small.matches,
  picked: picked && etchings.get(picked),
  handle: performance.now() - scrolledAt < scrollPause ? handleSpot() : undefined,
});

const enableSwitches = (holder: HTMLElement) => {
  const isChosen = (option: string) => Boolean(holder.querySelector(`[value="${option}"]:checked`));
  const read = () => {
    const before = tool;
    tool = isChosen('laser') ? 'laser' : 'gripper';
    style = isChosen('scan') ? 'scan' : 'drawing';
    if (tool !== before) {
      drawAgain(picked);
    }
    arm?.wake();
  };
  read();
  holder.addEventListener('change', read);
  holder.hidden = false;
};

const loadEtchings = () =>
  Promise.all(
    items.map(async (item) => {
      const holder = item.querySelector<HTMLButtonElement>('.drawing');
      const etching = holder && (await loadEtching(holder));
      if (etching) {
        etchings.set(item, etching);
        holder.disabled = false;
        holder.addEventListener('click', () => drawAgain(item));
      }
    }),
  );

if (list && search) {
  enableFinding(search, list, pickNearest);
}
if (stage && picture && beam && switches && handle) {
  stage.hidden = false;
  arm = await createArm({ picture, beam, wish });
  stage.hidden = !arm;
  if (arm) {
    await loadEtchings();
    handleSpot = enableHandle(handle);
    enableSwitches(switches);
    pickNearest();
    const { fit, wake } = arm;
    dark.addEventListener('change', wake);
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
  }
}
