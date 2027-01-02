import type { Choice } from './choice.ts';
import type { Place } from './listing.ts';
import { everywhere } from './visits.ts';

const arrow = 'M7 1 1 7l6 6';
const drawing = 'http://www.w3.org/2000/svg';

type Step = { readonly name: string; readonly path: string };

const linkTo = ({ name, path }: Step): HTMLAnchorElement => {
  const link = document.createElement('a');
  link.href = path;
  link.textContent = name;
  return link;
};

const backTo = ({ name, path }: Step): HTMLAnchorElement => {
  const link = linkTo({ name: '', path });
  const icon = document.createElementNS(drawing, 'svg');
  const line = document.createElementNS(drawing, 'path');
  icon.setAttribute('viewBox', '0 0 8 14');
  line.setAttribute('d', arrow);
  icon.append(line);
  link.append(icon);
  link.setAttribute('aria-label', `Back to ${name}`);
  return link;
};

const standingAt = ({ name }: Step): HTMLElement => {
  const here = document.createElement('span');
  here.textContent = name;
  return here;
};

export const showSteps = (
  path: HTMLElement,
  choice: Choice | undefined,
  place: Place | undefined,
): void => {
  path.hidden = !choice;
  if (!choice) {
    return;
  }
  const above = choice.country ?? { name: 'Everywhere', path: everywhere };
  const last = place ? linkTo(choice) : standingAt(choice);
  last.setAttribute('aria-current', place ? 'true' : 'page');
  const names = document.createElement('p');
  names.append(...(choice.country ? [linkTo(choice.country)] : []), last);
  path.replaceChildren(backTo(place ? choice : above), names);
};
