import { calm } from '../../shared/media.ts';

const flight = { duration: 340, easing: 'cubic-bezier(0.55, 0, 0.85, 0.35)' } as const;
const pull = { duration: 750, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' } as const;
const glow = { duration: 600, easing: 'ease-out' } as const;
const landing = { duration: 260, easing: 'ease-out' } as const;

const middleOf = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

const pathInto = (button: Element, bar: Element): Keyframe[] => {
  const [from, to] = [middleOf(bar), middleOf(button)];
  return [
    { transform: 'none', opacity: 1 },
    {
      transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(0.05, 0.3)`,
      opacity: 0.5,
    },
  ];
};

const flash = (button: Element) =>
  button.animate(
    [
      { transform: 'none' },
      { transform: 'scale(1.35)', color: 'var(--beam)' },
      { transform: 'none' },
    ],
    landing,
  );

const copyOf = (bar: HTMLElement, holder: HTMLElement): HTMLElement => {
  const [place, origin] = [bar.getBoundingClientRect(), holder.getBoundingClientRect()];
  const copy = document.createElement('div');
  copy.className = `${bar.className} zapping`;
  copy.append(...[...bar.childNodes].map((node) => node.cloneNode(true)));
  copy.inert = true;
  copy.style.left = `${place.left - origin.left}px`;
  copy.style.top = `${place.top - origin.top}px`;
  copy.style.width = `${place.width}px`;
  return copy;
};

export const zapInto = (button: Element, bar: HTMLElement, holder: HTMLElement): void => {
  if (calm.matches) {
    return;
  }
  const copy = copyOf(bar, holder);
  const path = pathInto(button, bar);
  holder.append(copy);
  copy.animate(path, flight).addEventListener('finish', () => {
    copy.remove();
    flash(button);
  });
};

export const zapOut = (button: Element, bar: HTMLElement): void => {
  if (!calm.matches) {
    bar.animate(pathInto(button, bar).reverse(), { ...flight, easing: 'ease-out' });
  }
};

export const pullOut = (button: Element, link: HTMLElement): void => {
  flash(button);
  link.animate(pathInto(button, link).reverse(), pull).addEventListener('finish', () => {
    link.animate([{ borderColor: 'var(--beam)', color: 'var(--beam)' }, {}], glow);
  });
};
