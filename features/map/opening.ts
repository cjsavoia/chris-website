import { calm } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import type { Arm } from '../../shared/robot/arm.ts';
import { startRobot } from '../../shared/robot/robot.ts';
import { type Building, willEtch } from './building.ts';

const fade = 250;
const patience = 3000;

export const createOpening = (building: Building) => {
  let arm: Arm | undefined;
  let over = false;
  const isOver = () => over;

  const redraw = () => {
    if (arm && !isOver() && willEtch()) {
      building.clear();
    } else {
      building.finish();
    }
    arm?.wake();
  };

  const hide = () => {
    const stage = must(document, '.arm', HTMLElement);
    for (const part of stage.children) {
      part.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: calm.matches ? 0 : fade,
        fill: 'forwards',
      });
    }
    setTimeout(
      () => {
        stage.hidden = true;
      },
      calm.matches ? 0 : fade,
    );
  };

  const end = () => {
    if (!isOver()) {
      over = true;
      building.finish();
      if (arm) {
        hide();
      }
    }
  };
  const drawing: Building = {
    ...building,
    etch: (share) => {
      const spots = building.etch(share);
      if (building.isDone()) {
        end();
      }
      return spots;
    },
  };
  const interrupt = () => {
    if (!building.isDone()) {
      end();
    }
  };

  return {
    wake: () => arm?.wake(),
    start: async (): Promise<void> => {
      if (isOver()) {
        return;
      }
      for (const event of ['pointerdown', 'wheel', 'scroll']) {
        addEventListener(event, interrupt, { once: true, passive: true });
      }
      const late = setTimeout(interrupt, patience);
      arm = await startRobot(() => ({ picked: drawing, handle: undefined, hurry: 1 }), redraw);
      clearTimeout(late);
      if (isOver()) {
        hide();
      }
      redraw();
    },
    end,
  };
};
