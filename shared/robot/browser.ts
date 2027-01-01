import { must } from '../must.ts';
import type { Spot } from './camera.ts';
import { type Etching, loadEtching } from './etching.ts';
import { startRobot } from './robot.ts';

const holder = must(document, 'main .drawing', HTMLElement);
let drawing: Etching | undefined;
let tapped: Spot | undefined;

const arm = await startRobot(
  () => ({ picked: drawing, handle: undefined, tapped, hurry: 1 }),
  ({ tool }, before) => {
    if (tool !== before.tool) {
      drawing?.clear();
      tapped = undefined;
    }
  },
  holder.matches('h1') ? holder : undefined,
);
if (arm) {
  drawing = await loadEtching(holder);
  arm.wake();
  addEventListener('scroll', arm.wake, { passive: true });
  document.addEventListener('pointerdown', ({ target, clientX: x, clientY: y }) => {
    if (!(target instanceof Element && target.closest('.look'))) {
      tapped = { x, y };
      arm.wake();
    }
  });
}
