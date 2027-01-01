import type { Spot, View } from './camera.ts';
import type { Etching } from './etching.ts';
import type { Choosable, ToolName } from './stand.ts';

export type Scene = {
  readonly view: View;
  readonly tool: Choosable;
  readonly speed: number;
  readonly picked: Etching | undefined;
  readonly handle: Spot | undefined;
  readonly tapped?: Spot | undefined;
  readonly writing?: boolean;
  readonly hurry: number;
  readonly calm: boolean;
};
export type Moment = {
  readonly tool: ToolName;
  readonly carried: Etching | undefined;
  readonly etched: readonly Spot[];
  readonly resting: boolean;
};

export const toolFor = ({ tool, picked, writing: isWriting }: Scene): ToolName =>
  isWriting && tool === 'gripper' && picked && !picked.isDone() ? 'pen' : tool;

export const isOnScreen = ({ view }: Scene, { box }: Etching): boolean => {
  const { top, bottom, height } = box();
  return height > 0 && bottom > 0 && top < view.height;
};
