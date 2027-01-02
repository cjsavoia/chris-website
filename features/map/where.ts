import { areas, type Place, type Town } from './groups.ts';
import { home } from './tables.ts';
import { shortOf } from './words.ts';

const areaOf = new Map(areas.map((area) => [area.name, area]));

export const whereOf = (place: Place): readonly string[] => {
  const area = areaOf.get(place.area);
  const names = [
    place.neighborhood,
    place.town ?? (area?.level === 'City' ? shortOf(area.name) : undefined),
    place.region ?? (area?.country === home ? area.within : area?.region),
    area?.country,
  ].filter((name) => name !== null && name !== undefined);
  return [...new Set(names)].filter((name) => name !== place.name);
};

export const whereOfTown = ({ area: within, name }: Town): readonly string[] => {
  const area = areaOf.get(within);
  const names = [area?.country === home ? area.within : area?.region, area?.country].filter(
    (one) => one !== null && one !== undefined,
  );
  return [...new Set(names)].filter((one) => one !== name);
};

type Copied = { readonly shown: string; readonly text: string };

const copiedOf: Record<Place['copies'], (place: Place) => Copied> = {
  Address: ({ street, locality, area }) => ({
    shown: street ?? '',
    text: [street, locality, areaOf.get(area)?.country].filter(Boolean).join(', '),
  }),
  Name: (place) => ({ shown: '', text: [place.name, ...whereOf(place)].join(', ') }),
  Position: ({ latitude, longitude }) => {
    const position = `${latitude}, ${longitude}`;
    return { shown: position, text: position };
  },
};

export const copiedFrom = (place: Place): Copied => copiedOf[place.copies](place);
