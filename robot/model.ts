export type Joints = readonly [number, number, number, number, number, number];
export type Model = {
  readonly lengths: {
    readonly base: number;
    readonly upperArm: number;
    readonly forearm: number;
    readonly wrist1: number;
    readonly wrist2: number;
    readonly wrist3: number;
  };
  readonly jointSpeeds: Joints;
  readonly toolSpeeds: { readonly slowest: number; readonly fastest: number };
};

const perSecond = (degrees: number): number => (degrees * Math.PI) / 180;

export const ur10g1750: Model = {
  lengths: {
    base: 0.2186,
    upperArm: 0.8989,
    forearm: 0.7149,
    wrist1: 0.1824,
    wrist2: 0.1361,
    wrist3: 0.1434,
  },
  jointSpeeds: [
    perSecond(180),
    perSecond(180),
    perSecond(240),
    perSecond(300),
    perSecond(300),
    perSecond(300),
  ],
  toolSpeeds: { slowest: 0.25, fastest: 5 },
};
