import type { Choice } from './choice.ts';
import type { Place } from './listing.ts';
import { everywhere } from './visits.ts';

const arrow = 'M7 1 1 7l6 6';
const drawing = 'http://www.w3.org/2000/svg';

const linkTo = (name: string, path: string): HTMLAnchorElement => {
  const link = document.createElement('a');
  link.href = path;
  link.textContent = name;
  return link;
};

const backTo = (name: string, path: string): HTMLAnchorElement => {
  const link = linkTo('', path);
  const icon = document.createElementNS(drawing, 'svg');
  const line = document.createElementNS(drawing, 'path');
  icon.setAttribute('viewBox', '0 0 8 14');
  line.setAttribute('d', arrow);
  icon.append(line);
  link.append(icon);
  link.setAttribute('aria-label', `Back to ${name}`);
  return link;
};

export const showSteps = (
  path: HTMLElement,
  choice: Choice | undefined,
  place: Place | undefined,
  from: string,
): void => {
  const steps = [
    { name: 'Everywhere', path: everywhere },
    ...(choice?.country ? [choice.country] : []),
    ...(choice ? [choice] : []),
  ];
  const here = place?.name ?? choice?.name;
  const above = place ? steps : steps.slice(0, -1);
  const last = place ? above.at(-1) : above.find((step) => step.path === from);
  path.hidden = !(choice && here && last);
  if (here && last) {
    const now = document.createElement('span');
    now.textContent = here;
    now.setAttribute('aria-current', 'page');
    path.replaceChildren(
      backTo(last.name, last.path),
      ...above.map((step) => linkTo(step.name, step.path)),
      now,
    );
    path.scrollLeft = path.scrollWidth;
  }
};
