import { calm, small } from '../media.ts';
import { must } from '../must.ts';
import { settings } from '../settings/settings.ts';
import { type Choice, chosen, whenChosen } from '../settings/switches.ts';
import { type Arm, createArm, type Wish } from './arm.ts';

export const startRobot = async (
  interest: () => Pick<Wish, 'picked' | 'handle' | 'tapped' | 'hurry'>,
  changed: (choice: Choice, before: Choice) => void,
  name?: HTMLElement,
): Promise<Arm | undefined> => {
  const stage = must(document, '.arm', HTMLElement);
  const picture = must(stage, 'canvas', HTMLCanvasElement);
  const beam = must(stage, 'svg', SVGElement);
  let choice = chosen();
  stage.hidden = false;
  const arm = await createArm({
    picture,
    beam,
    name,
    wish: () => ({
      tool: choice.tool,
      speed: choice.speed / settings.speed.to,
      style: choice.view === 'light' ? 'drawing' : 'scan',
      ...interest(),
      calm: calm.matches,
      small: small.matches,
    }),
  });
  if (!arm) {
    stage.hidden = true;
    return;
  }
  whenChosen((wanted) => {
    const before = choice;
    choice = wanted;
    changed(choice, before);
    arm.wake();
  });
  document.addEventListener('visibilitychange', arm.wake);
  new ResizeObserver(() => requestAnimationFrame(arm.fit)).observe(picture);
  return arm;
};
