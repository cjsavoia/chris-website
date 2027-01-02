import type { Mistake } from '../mistake.ts';

export const mistakes: readonly Mistake[] = [
  {
    file: 'shared/robot/writing.ts',
    from: 'metersTall: 0.635, metersWide: 1.18',
    to: 'metersTall: 0.8, metersWide: 2',
    caughtBy: 'the pen stays on the line and the whole arm in view, 390 wide',
  },
  {
    file: 'shared/robot/beam.ts',
    from: 'Math.min(hypotenuseOf(inLens), lensRadius)',
    to: 'hypotenuseOf(inLens) * 4',
    caughtBy: 'the laser steers its beam through the lens, and never from beside it',
  },
  {
    file: 'shared/robot/beam.ts',
    from: "beam.toggleAttribute('hidden', !last);",
    to: "beam.removeAttribute('hidden');",
    caughtBy: 'the laser beam goes out when a drawing is done',
  },
  {
    file: 'shared/robot/positions.ts',
    from: 'drawing.focus ? view.toWorld(drawing.focus()) : upTo',
    to: 'upTo',
    caughtBy: 'the arm stays calm while the laser etches the grid',
  },
  {
    file: 'shared/robot/room.ts',
    from: 'isOnScreen(room, box()) && isWhole(room, box())',
    to: 'isOnScreen(room, box())',
    caughtBy: 'on /projects?tool=laser, the robot draws only what is fully on the screen',
  },
  {
    file: 'shared/robot/conditions.ts',
    from: 'picked && canDraw(room, picked) ? picked : undefined',
    to: 'picked?.isDone() ? undefined : picked',
    caughtBy: 'the robot never starts a drawing that is partly off the screen, but finishes one',
  },
  {
    file: 'shared/robot/conditions.ts',
    from: '!isLaser || !toDraw(scene)',
    to: '!isLaser || scene.picked',
    caughtBy: 'the laser follows the scroll handle, but only when nothing is left to etch',
  },
  {
    file: 'shared/robot/conditions.ts',
    from: ' && isInReach(cell, scrollBar, isLaser)',
    to: '',
    caughtBy: 'the gripper skips the scroll handle when it is too slow to get there',
  },
  {
    file: 'shared/robot/program.ts',
    from: '  when(tapped, goToTap),\n',
    to: '',
    caughtBy: 'the robot goes where a visitor taps, and then back to where it rests',
  },
  {
    file: 'shared/robot/program.ts',
    from: '  set(lastTap, answered),\n',
    to: '',
    caughtBy: '/contact keeps its words clear of the gripper, also after a tap',
  },
  {
    file: 'shared/robot/writing.ts',
    from: 'small: { across: 0.345, above: 0.23,',
    to: 'small: { across: 0.345, above: -0.3,',
    caughtBy: '/ keeps its words clear of the laser',
  },
  {
    file: 'shared/robot/program.ts',
    from: '  when(wrongDrawing, putDrawingBack),\n',
    to: '',
    caughtBy: 'the robot chooses putDrawingBack when it should, and only then',
  },
  {
    file: 'robot/program.ts',
    from: '|| running?.about !== chosen?.about',
    to: '',
    caughtBy: 'a program runs its lines in order, and starts again for something new',
  },
  {
    file: 'shared/robot/shaders.ts',
    from: ' * shownBehindWords(stays)',
    to: '',
    caughtBy: 'links stay readable while the robot passes behind them, in dark',
  },
  {
    file: 'shared/robot/shaders.ts',
    from: ' * fadedBehindWords()',
    to: '',
    caughtBy: 'links stay readable while the robot passes behind them, in light',
  },
  {
    file: 'shared/robot/places.ts',
    from: '[0.25, 0.2, 0.14]',
    to: '[0.21, 0.26, 0.06]',
    caughtBy: "the laser's head calmly turns towards what it draws, 390 wide",
  },
  {
    file: 'shared/robot/places.ts',
    from: 'share: 0.85',
    to: 'share: 0',
    caughtBy: 'the laser calmly hovers and steers its beam over the name, 1440 wide',
  },
  {
    file: 'shared/robot/pace.ts',
    from: 'overDrawing = { speed: 0.55, blend: 0.1, acceleration: 5 }',
    to: 'overDrawing = { speed: 1, blend: 0.1 }',
    caughtBy: "the laser's head calmly turns towards what it draws, 390 wide",
  },
  {
    file: 'shared/robot/arm.ts',
    from: 'stepsToFinish = 8',
    to: 'stepsToFinish = 1',
    caughtBy: 'with reduced motion, a new screen size does not draw the robot again and again',
  },
];
