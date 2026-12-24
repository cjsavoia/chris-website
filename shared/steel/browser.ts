import { animate } from './animate.ts';
import { createSteel } from './steel.ts';

const plate = document.querySelector<HTMLElement>('.steel');
const heading = plate?.querySelector('h1');
const canvas = plate?.querySelector('canvas');

if (plate && heading && canvas) {
  const style = getComputedStyle(heading);
  await document.fonts.load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`);
  const steel = createSteel(canvas);
  if (steel) {
    animate(plate, heading, canvas, steel);
  }
}
