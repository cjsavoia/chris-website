import type { Etching } from '../robot/etching.ts';
import { canDraw, isOnScreen, roomOnScreen } from '../robot/room.ts';

export const isInView = ({ box }: Etching): boolean => isOnScreen(roomOnScreen(), box());

export const waitingIn = (shown: readonly Etching[]): readonly Etching[] => {
  const room = roomOnScreen();
  return shown.filter((drawing) => canDraw(room, drawing));
};
