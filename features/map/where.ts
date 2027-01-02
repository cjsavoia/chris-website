import { areas, type Place } from './groups.ts';

const areaOf = new Map(areas.map((area) => [area.name, area]));

export const whereOf = (place: Place): readonly string[] => {
  const area = areaOf.get(place.area);
  const names = [
    place.neighborhood,
    place.town ?? area?.city,
    place.region ?? area?.region,
    area?.country,
  ].filter((name) => name !== null && name !== undefined);
  return [...new Set(names)].filter((name) => name !== place.name);
};

export const addressOfPlace = ({ street, locality, area }: Place): string =>
  [street, locality, areaOf.get(area)?.country].filter(Boolean).join(', ');
