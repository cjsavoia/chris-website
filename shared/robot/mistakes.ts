import type { Mistake } from '../mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'shared/robot/mesh.ts',
    from: 'sides.length === 1 || new Set(sides).size > 1',
    to: 'new Set(sides).size > 1',
    caughtBy: 'a line is drawn all around every seal',
  },
  {
    file: 'shared/robot/browser.ts',
    from: "holder.matches('h1') ? holder : undefined",
    to: 'undefined',
    caughtBy: 'the gripper writes the name a little at a time, with a pen',
  },
  {
    file: 'shared/robot/writing.ts',
    from: 'metersTall: 0.54',
    to: 'metersTall: 0.8',
    caughtBy: 'the pen stays on the line and the whole arm in view, 390 wide',
  },
  {
    file: 'robot/model.ts',
    from: 'fastest: 5 }',
    to: 'fastest: 8 }',
    caughtBy: 'the tool never passes 5 m/s, even with joints that could go faster',
  },
  {
    file: 'robot/model.ts',
    from: 'perSecond(240)',
    to: 'perSecond(300)',
    caughtBy: "the robot keeps to UR's limits while it writes the name, 1440 wide",
  },
  {
    file: 'robot/robot.ts',
    from: '(jointSpeeds[index] ?? 0) * seconds',
    to: '12 * seconds',
    caughtBy: "the gripper keeps to UR's limits wherever it is sent, at full speed",
  },
  {
    file: 'robot/robot.ts',
    from: 'for (const rule of rules)',
    to: 'for (const rule of rules.slice(0, 2))',
    caughtBy: 'another arm and another rule plug in',
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'robot.setSpeed(scene.calm ? 1 : scene.speed);',
    to: '',
    caughtBy: "the laser keeps to UR's limits while it draws and scrolls, 390 wide",
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'isStill && !busy &&',
    to: 'isStill &&',
    caughtBy: "the robot keeps to UR's limits while it writes the name, 1440 wide",
  },
  {
    file: 'shared/settings/panel.ts',
    from: '[type="radio"], ',
    to: 'input, ',
    caughtBy: 'the speed of the robot is a slider without units that stays from page to page',
  },
  {
    file: 'robot/rules.ts',
    from: 'elbow: 20,',
    to: 'elbow: 1,',
    caughtBy: "the laser keeps to UR's limits wherever it is sent, at the lowest speed",
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'seconds / secondsToEtch(scene.speed)',
    to: '1',
    caughtBy: 'the laser etches the drawing again',
  },
  {
    file: 'shared/robot/beam.ts',
    from: 'Math.min(hypotenuseOf(inLens), lensRadius)',
    to: 'hypotenuseOf(inLens) * 4',
    caughtBy: 'the laser steers its beam through the lens, and never from beside it',
  },
  {
    file: 'robot/rope.ts',
    from: 'clear(obstacles);',
    to: '',
    caughtBy:
      "the laser's cable keeps its length, bends gently and stays off the arm, on a desktop",
  },
  {
    file: 'robot/rope.ts',
    from: 'const sticking = 0.1;',
    to: 'const sticking = 0;',
    caughtBy: "the laser's cable comes to rest after the arm does, on a phone",
  },
  {
    file: 'shared/robot/beam.ts',
    from: "beam.toggleAttribute('hidden', !last);",
    to: "beam.removeAttribute('hidden');",
    caughtBy: 'the laser beam goes out when a drawing is done',
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'focus ? scene.view.toWorld(focus()) : spot',
    to: 'spot',
    caughtBy: 'the arm stays calm while the laser etches the grid',
  },
  {
    file: 'shared/robot/routine.ts',
    from: '|| scene.picked?.isDone() === true)',
    to: '|| scene.picked !== undefined)',
    caughtBy: 'the laser follows the scroll handle, but only when nothing is left to etch',
  },
  {
    file: 'shared/robot/routine.ts',
    from: ' && isInReach(scene, handle)',
    to: '',
    caughtBy: 'the gripper skips the scroll handle when it is too slow to get there',
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'if (isVisiting(scene) && !carried)',
    to: 'if (isVisiting(scene) && carried)',
    caughtBy: 'the robot goes where a visitor taps, and then finishes the name',
  },
  {
    file: 'shared/robot/scene.ts',
    from: "&& !picked.isDone() ? 'pen'",
    to: "? 'pen'",
    caughtBy: 'the gripper fetches its pen off the screen, and puts it back there',
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'const scene = withStarted(asked);',
    to: 'const scene = asked;',
    caughtBy: 'the robot finishes the drawing it started before it goes to another',
  },
  {
    file: 'robot/kinematics.ts',
    from: 'Math.PI - Math.asin(',
    to: 'Math.PI + Math.asin(',
    caughtBy: 'the arm puts its tool exactly where it is asked to',
  },
  {
    file: 'shared/robot/browser.ts',
    from: 'drawing?.clear();',
    to: '',
    caughtBy: 'the robot draws the name, and draws it again with another tool',
  },
];
