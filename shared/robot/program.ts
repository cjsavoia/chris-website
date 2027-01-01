import { changeTool, follow, move, program, set, wait, when } from '../../robot/program.ts';
import {
  allDrawn,
  appearing,
  drawingToBring,
  drawingToEtch,
  nameToEtch,
  nameToWrite,
  scrolling,
  tapped,
  wrongDrawing,
  wrongTool,
} from './conditions.ts';
import {
  answered,
  closed,
  closedOnDrawing,
  closedOnScrollBar,
  empty,
  etch,
  gripper,
  hand,
  holding,
  laser,
  lastTap,
  off,
  on,
  open,
  page,
  showing,
  write,
} from './outputs.ts';
import {
  alongScrollBar,
  asNeeded,
  hovering,
  nearTap,
  overDrawing,
  quickly,
  toRest,
  withThePen,
} from './pace.ts';
import {
  card,
  nextLetter,
  nextLine,
  overNextLetter,
  restingPlace,
  scrollBar,
  storage,
  tap,
} from './positions.ts';
import { toolNamed } from './stand.ts';

export const standStill = program();

export const fetchTool = program(move(storage), set(hand, empty), changeTool(toolNamed));

export const putDrawingBack = program(move(storage), set(hand, empty));

export const goToTap = program(
  set(gripper, open),
  move(tap, { speed: quickly, blend: nearTap }),
  set(laser, on),
  move(tap, { speed: quickly }),
  set(gripper, closed),
  wait(1),
  set(lastTap, answered),
);

export const followScrollBar = program(
  set(gripper, open),
  move(scrollBar, alongScrollBar),
  set(gripper, closedOnScrollBar),
  set(laser, on),
  follow(scrollBar, { speed: alongScrollBar.speed }),
);

export const writeName = program(
  set(gripper, closed),
  follow(nextLetter, { ...withThePen, doing: write }),
);

export const etchName = program(
  set(laser, on),
  follow(overNextLetter, { ...hovering, doing: write }),
);

export const etchDrawing = program(
  move(nextLine, overDrawing),
  set(laser, on),
  follow(nextLine, { ...overDrawing, doing: etch }),
);

export const bringDrawing = program(
  set(gripper, open),
  move(storage, { speed: asNeeded }),
  set(hand, holding),
  set(gripper, closedOnDrawing),
  move(card, { speed: asNeeded }),
  set(page, showing),
  set(hand, empty),
);

export const rest = program(
  set(gripper, open),
  set(laser, off),
  follow(restingPlace, { speed: toRest }),
);

export const logic = [
  when(appearing, standStill),
  when(wrongTool, fetchTool),
  when(wrongDrawing, putDrawingBack),
  when(tapped, goToTap),
  when(scrolling, followScrollBar),
  when(nameToWrite, writeName),
  when(nameToEtch, etchName),
  when(drawingToEtch, etchDrawing),
  when(drawingToBring, bringDrawing),
  when(allDrawn, rest),
];
