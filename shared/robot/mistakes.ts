import type { Mistake } from '../mistake.ts';

export const mistakes: readonly Mistake[] = [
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
    file: 'shared/robot/motion.ts',
    from: 'fastest = { tip: 5,',
    to: 'fastest = { tip: 8,',
    caughtBy: 'the gripper stays under 5 m/s and clear of singularities, 1440 wide',
  },
  {
    file: 'shared/robot/singularities.ts',
    from: 'elbow: 20,',
    to: 'elbow: 1,',
    caughtBy: 'a place that is too far, too close or in line with the wrist is moved clear',
  },
  {
    file: 'shared/robot/routine.ts',
    from: 'seconds / etchSeconds',
    to: '1',
    caughtBy: 'the laser etches the drawing again',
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
    from: "tool === 'laser' && picked?.isDone()",
    to: "tool === 'laser'",
    caughtBy: 'the laser follows the scroll handle, but only when nothing is left to etch',
  },
  {
    file: 'shared/robot/kinematics.ts',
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
