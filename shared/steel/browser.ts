import { animate } from './animate.ts';
import { createSteel } from './steel.ts';

const plate = document.querySelector<HTMLElement>('.steel');
const canvas = plate?.querySelector('canvas');
const steel = canvas && createSteel(canvas);

if (plate && canvas && steel) {
  animate(plate, canvas, steel);
}
