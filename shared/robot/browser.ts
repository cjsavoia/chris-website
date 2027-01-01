import { must } from '../must.ts';
import { type Etching, loadEtching } from './etching.ts';
import { startRobot } from './robot.ts';

const holder = must(document, 'main .drawing', HTMLElement);
let drawing: Etching | undefined;

const arm = await startRobot(
  () => ({ picked: drawing, handle: undefined, hurry: 1 }),
  ({ tool }, before) => {
    if (tool !== before.tool) {
      drawing?.clear();
    }
  },
  holder.matches('h1') ? holder : undefined,
);
if (arm) {
  drawing = await loadEtching(holder);
  arm.wake();
}
