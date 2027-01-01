import type { Choice } from './choice.ts';
import type { Tower } from './globe/towers.ts';
import { type Area, isShown, type Listing, type Place } from './listing.ts';

export type Target = Area | Place;

const ofPlace = (place: Place, picked: Place | undefined): Tower<Target> => ({
  at: place.at,
  count: 2,
  isLit: true,
  isPlace: true,
  isPicked: place === picked,
  text: place.name,
  target: place,
});

const ofArea = (area: Area, isLit: boolean): Tower<Target> => ({
  at: area.at,
  count: area.places.filter(isShown).length,
  isLit,
  isPlace: false,
  isPicked: false,
  text: area.name,
  target: area,
});

export const towersFor = (
  { areas }: Listing,
  choice: Choice | undefined,
  picked: Place | undefined,
): readonly Tower<Target>[] => {
  const inside = choice?.areas ?? [];
  const isCity = inside.length === 1;
  const places = isCity ? inside.flatMap((area) => area.places.filter(isShown)) : [];
  const first = [...places].sort((one, other) => Number(other === picked) - Number(one === picked));
  const around = areas
    .filter((area) => !(isCity && inside.includes(area)))
    .filter((area) => area.places.some(isShown))
    .sort((one, other) => Number(inside.includes(other)) - Number(inside.includes(one)));
  return [
    ...first.map((place) => ofPlace(place, picked)),
    ...around.map((area) => ofArea(area, inside.includes(area))),
  ];
};
