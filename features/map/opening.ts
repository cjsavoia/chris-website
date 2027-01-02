import { calm } from '../../shared/media.ts';
import { must } from '../../shared/must.ts';
import type { Arm } from '../../shared/robot/arm.ts';
import { startRobot } from '../../shared/robot/robot.ts';
import { chosen } from '../../shared/settings/switches.ts';
import type { Building } from './building.ts';
import type { Globe } from './globe/globe.ts';

const fade = 250;

export const createOpening = (building: Building) => {
  let arm: Arm | undefined;
  let over = false;
  const isOver = () => over;

  const redraw = () => {
    if (arm && !isOver() && chosen().tool === 'laser') {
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

  return {
    wake: () => arm?.wake(),
    start: async (globe: Globe): Promise<void> => {
      if (isOver()) {
        building.finish();
        return;
      }
      arm = await startRobot(
        () => ({ picked: building, handle: globe.isMoving() ? globe.rim() : undefined, hurry: 1 }),
        redraw,
      );
      if (isOver()) {
        hide();
      }
      redraw();
    },
    end: () => {
      if (!isOver()) {
        over = true;
        building.finish();
        if (arm) {
          hide();
        }
      }
    },
  };
};
