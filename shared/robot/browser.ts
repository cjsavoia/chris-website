import { must } from '../must.ts';
import { type Etching, loadEtching } from './etching.ts';
import { startRobot } from './robot.ts';

let drawing: Etching | undefined;

const arm = await startRobot(
  () => ({ picked: drawing, handle: undefined, hurry: 1 }),
  ({ tool }, before) => {
    if (tool !== before.tool) {
      drawing?.clear();
    }
  },
);
if (arm) {
  drawing = await loadEtching(must(document, 'main .drawing', HTMLElement));
  arm.wake();
}
