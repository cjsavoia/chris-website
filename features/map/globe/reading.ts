import type { Camera } from './camera.ts';
import { closeUpFrom } from './close.ts';
import type { Labels } from './labels.ts';
import type { Name } from './names.ts';
import type { Labeled } from './targets.ts';
import type { Standing } from './towers.ts';

const earth = 6371;
const kilometers = { placesFrom: 9.5, placesFirst: 4 } as const;
const shortest = 2;
const quiet = { town: 0.6, neighborhood: 0.82, street: 0.6, tower: 0.85, unpicked: 0.35 } as const;

const streetNames = (camera: Camera, labels: Labels): readonly Name[] =>
  labels.streets(camera).flatMap(({ text, ends }): readonly Name[] => {
    const [from, to] = ends.map((end) => camera.toScreen(end));
    if (!(from && to) || Math.hypot(to.x - from.x, to.y - from.y) < shortest) {
      return [];
    }
    const turn = Math.atan((to.y - from.y) / (to.x - from.x || 1e-6));
    const at = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    return [{ text, at, turn, look: 'street', strength: quiet.street }];
  });

export const readingOrder = <Target>(
  camera: Camera,
  standing: readonly Standing<Target>[],
  labels: Labels,
): readonly Labeled<Target>[] => {
  const isClose = camera.zoom > closeUpFrom;
  const hasPicked = standing.some(({ tower }) => tower.isPicked);
  const fade = <One extends Name>(name: One): One =>
    hasPicked && name.look !== 'picked'
      ? { ...name, strength: name.strength * quiet.unpicked }
      : name;
  const away = camera.away * earth;
  const places = standing
    .filter(
      ({ tower }) =>
        !isClose ||
        tower.isPicked ||
        tower.isPointed ||
        away < kilometers.placesFrom ||
        !tower.isPlace,
    )
    .map(
      ({
        tower: { text, isLit, isPicked, isPointed, isTown, target },
        tip,
        radius,
      }): Labeled<Target> & { isPicked: boolean } => ({
        text,
        target,
        isPicked: isPicked || isPointed,
        at: tip,
        radius,
        look: isPicked ? 'picked' : isTown ? 'neighborhood' : 'place',
        strength: isLit || !isClose ? 1 : quiet.tower,
      }),
    );
  if (!isClose) {
    return [...places]
      .sort((one, other) => Number(other.isPicked) - Number(one.isPicked))
      .map(fade);
  }
  const isPlacesFirst = away < kilometers.placesFirst;
  const around = labels
    .around(
      camera,
      standing.filter(({ tower }) => tower.isPlace).map(({ tower }) => tower.at),
    )
    .flatMap(({ text, at, kind }): readonly Name[] => {
      const spot = camera.toScreen(at);
      const strength = quiet[kind];
      return spot ? [{ text, at: spot, look: kind, strength }] : [];
    });
  return [
    ...places.filter(({ isPicked }) => isPicked),
    ...(isPlacesFirst ? [] : around),
    ...places.filter(({ isPicked }) => !isPicked),
    ...streetNames(camera, labels),
    ...(isPlacesFirst ? around : []),
  ].map(fade);
};
