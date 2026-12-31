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
const [picture, beam] = stage?.querySelectorAll('canvas') ?? [];
const list = document.querySelector<HTMLElement>('.picks');
const search = document.querySelector<HTMLElement>('.find');
const switches = document.querySelector<HTMLElement>('.switches');
const handle = document.querySelector<HTMLElement>('.handle');
const items = [...document.querySelectorAll<HTMLElement>('.picks li')];

const etchings = new Map<HTMLElement, Etching>();
let picked: HTMLElement | undefined;
let tool: Tool = 'gripper';
let style: Style = dark.matches ? 'scan' : 'drawing';
let scrolledAt = Number.NEGATIVE_INFINITY;
let handleSpot: () => Wish['handle'] = () => undefined;
let arm: Arm | undefined;

const pick = (item: HTMLElement | undefined) => {
  picked?.removeAttribute('data-picked');
  item?.setAttribute('data-picked', '');
  picked = item;
  arm?.wake();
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

const showStyle = () => {
  document.documentElement.style.colorScheme = style === 'scan' ? 'dark' : 'light';
  arm?.wake();
};

const enableSwitches = (holder: HTMLElement) => {
  const [toolSwitch, styleSwitch] = holder.querySelectorAll('button');
  const label = () => {
    if (toolSwitch && styleSwitch) {
      toolSwitch.textContent = tool === 'gripper' ? 'Laser' : 'Gripper';
      styleSwitch.textContent = style === 'scan' ? 'Drawing' : 'Scan';
    }
  };
  toolSwitch?.addEventListener('click', () => {
    tool = tool === 'gripper' ? 'laser' : 'gripper';
    if (picked) {
      etchings.get(picked)?.clear();
    }
    label();
    arm?.wake();
  });
  styleSwitch?.addEventListener('click', () => {
    style = style === 'scan' ? 'drawing' : 'scan';
    label();
    showStyle();
  });
  label();
  holder.hidden = false;
};

const loadEtchings = () =>
  Promise.all(
    items.map(async (item) => {
      const holder = item.querySelector('.drawing');
      const etching = holder && (await loadEtching(holder));
      if (etching) {
        etchings.set(item, etching);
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
    showStyle();
    pickNearest();
    const { fit } = arm;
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
