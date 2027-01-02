import type { Spot } from '../../../shared/robot/camera.ts';
import type { Name, Written } from './names.ts';
import type { Standing } from './towers.ts';

const easyToTouch = { tower: 22, name: 6 } as const;

export type Labeled<Target> = Name & { readonly target?: Target };

const distanceTo = ({ foot, tip }: Standing<unknown>, { x, y }: Spot): number => {
  const [across, down] = [tip.x - foot.x, tip.y - foot.y];
  const long = across * across + down * down || 1;
  const share = ((x - foot.x) * across + (y - foot.y) * down) / long;
  const along = Math.min(Math.max(share, 0), 1);
  return Math.hypot(x - foot.x - across * along, y - foot.y - down * along);
};

export const targetAt = <Target>(
  standing: readonly Standing<Target>[],
  written: readonly Written<Labeled<Target>>[],
  spot: Spot,
): Target | undefined => {
  const around = easyToTouch.name;
  const named = written.find(
    ({ box }) =>
      spot.x > box.left - around &&
      spot.x < box.right + around &&
      spot.y > box.top - around &&
      spot.y < box.bottom + around,
  );
  const near = standing
    .map((one) => ({ one, distance: distanceTo(one, spot) }))
    .filter(({ distance }) => distance < easyToTouch.tower)
    .sort((one, other) => one.distance - other.distance);
  return named?.name.target ?? near[0]?.one.tower.target;
};
