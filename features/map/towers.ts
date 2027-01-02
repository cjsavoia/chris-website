import type { Choice } from './choice.ts';
import type { Tower } from './globe/towers.ts';
import { type Area, countIn, isShown, type Listing, type Place } from './listing.ts';

export type Target = Area | Place;

const ofPlace = (
  place: Place,
  picked: Place | undefined,
  pointed: Place | undefined,
): Tower<Target> => ({
  at: place.at,
  count: 2,
  isLit: true,
  isFaint: picked !== undefined && place !== picked,
  shade: place.shade,
  isPlace: true,
  isTown: place.isTown,
  isOpen: false,
  isPicked: place === picked,
  isPointed: place === pointed,
  text: place.name,
  target: place,
});

const ofArea = (area: Area, isLit: boolean, isFaint: boolean, isOpen: boolean): Tower<Target> => ({
  at: area.at,
  count: Math.max(countIn(area.places.filter(isShown)), 1),
  isLit,
  isFaint,
  shade: 'beam',
  isPlace: false,
  isTown: false,
  isOpen,
  isPicked: false,
  isPointed: false,
  text: area.name,
  target: area,
});

export const towersFor = (
  { areas }: Listing,
  choice: Choice | undefined,
  picked: Place | undefined,
  pointed: Place | undefined,
): readonly Tower<Target>[] => {
  const inside = choice?.areas ?? [];
  const isCity = inside.length === 1;
  const shown = isCity ? inside.flatMap((area) => area.places.filter(isShown)) : [];
  const places = [...new Set([picked, pointed, ...shown])].filter((one) => one !== undefined);
  const around = areas
    .filter((area) => area.places.some(isShown))
    .sort(
      (one, other) =>
        Number(inside.includes(other)) - Number(inside.includes(one)) ||
        Number('big' in other.item.dataset) - Number('big' in one.item.dataset) ||
        other.places.length - one.places.length,
    );
  return [
    ...places.map((place) => ofPlace(place, picked, pointed)),
    ...around.map((area) => {
      const isInside = inside.includes(area);
      return ofArea(area, !choice || isInside, picked !== undefined, isCity && isInside);
    }),
  ];
};
