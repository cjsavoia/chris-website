import { type Arm, createArm } from './arm/arm.ts';
import type { Spot } from './arm/camera.ts';

const stage = document.querySelector<HTMLElement>('.arm');
const [picture, notes] = stage?.querySelectorAll('canvas') ?? [];
const button = stage?.querySelector('button');
const links = [...document.querySelectorAll<HTMLAnchorElement>('.links a')];

const small = matchMedia('(width < 48rem)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const dark = matchMedia('(prefers-color-scheme: dark)');

let active = links[0];
let arm: Arm | undefined;

const target = (): Spot => {
  if (!active) {
    return { x: 0, y: 0 };
  }
  const words = document.createRange();
  words.selectNode(active.firstChild ?? active);
  const { left, right, top, height } = words.getBoundingClientRect();
  if (small.matches) {
    return { x: Math.min((left + right) / 2, innerWidth * 0.55), y: innerHeight * 0.5 };
  }
  const site = active.querySelector('small')?.getBoundingClientRect();
  return { x: (site?.right ?? right) + 28, y: top + height / 2 };
};

const layout = () => ({
  small: small.matches,
  calm: calm.matches,
  textEnd: Math.max(...links.map((link) => link.getBoundingClientRect().right)),
});

const choose = (link: HTMLAnchorElement) => {
  active?.removeAttribute('data-active');
  link.setAttribute('data-active', '');
  active = link;
  arm?.follow();
};

const distanceBelowArm = (link: HTMLAnchorElement): number => {
  const { top, height } = link.getBoundingClientRect();
  return Math.abs(top + height / 2 - innerHeight * 0.56);
};

const followScroll = () => {
  if (small.matches && active) {
    choose(
      links.reduce((best, link) => (distanceBelowArm(link) < distanceBelowArm(best) ? link : best)),
    );
  } else {
    arm?.follow();
  }
};

const showStyle = (scan: boolean) => {
  document.documentElement.style.colorScheme = scan ? 'dark' : 'light';
  arm?.show(scan ? 'scan' : 'drawing');
  if (button) {
    button.textContent = scan ? 'Drawing' : 'Scan';
  }
};

const file = await fetch('/models/ur10g-1750.bin');
if (stage && picture && notes && button && file.ok) {
  stage.hidden = false;
  arm = createArm(await file.arrayBuffer(), { stage, picture, notes, target, layout });
  stage.hidden = !arm;
}

if (stage && button && arm && active) {
  const { fit } = arm;
  let scan = dark.matches;
  choose(active);
  showStyle(scan);
  new ResizeObserver(() => {
    fit();
    followScroll();
  }).observe(stage);
  addEventListener('scroll', followScroll, { passive: true });
  button.addEventListener('click', () => {
    scan = !scan;
    showStyle(scan);
  });
  for (const link of links) {
    link.addEventListener('focus', () => choose(link));
    link.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse') {
        choose(link);
      }
    });
  }
}
