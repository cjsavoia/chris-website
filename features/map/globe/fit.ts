import type { Vector } from '../../../robot/matrix.ts';
import { type Aim, aimCamera, type Frame } from './camera.ts';
import type { Stop } from './flight.ts';
import { crowdOf, middleOf, positionOf, reachOf } from './sphere.ts';
import { isHalfway } from './street-view.ts';

const closest = { alone: 1500, crowd: 6000 } as const;
const room = { city: 0.74, wide: 0.55, onPhone: 0.52 } as const;
const edge = { top: 12, bottom: 64, side: 8 } as const;
const step = 1.08;

const zoomToFit = (places: readonly Vector[], aim: Aim, frame: Frame): number => {
  const camera = aimCamera(aim, frame);
  const { toScreen } = camera;
  const isInView = places.every((place) => {
    const { x, y } = toScreen(place) ?? { x: -1, y: -1 };
    const isAcross = x > edge.side && x < frame.width - edge.side;
    return isAcross && y > (frame.above ?? 0) + edge.top && y < frame.height - edge.bottom;
  });
  return (isInView && !isHalfway(camera)) || aim.zoom < step
    ? aim.zoom
    : zoomToFit(places, { ...aim, zoom: aim.zoom / step }, frame);
};

export const stopOver = (places: readonly Vector[], isWide: boolean, frame: Frame): Stop => {
  const crowd = isWide ? places : crowdOf(places);
  const middle = middleOf(crowd);
  const center = positionOf(middle);
  const space = isWide ? room.wide : frame.isPhone ? room.onPhone : room.city;
  const most = crowd.length > 1 ? closest.crowd : closest.alone;
  const zoom = Math.min(space / reachOf(crowd, middle), most);
  return { center, radius: zoomToFit(crowd, { center, zoom }, frame) };
};
