import type { Area, Country, Listing, Place } from './listing.ts';
import { slugOf } from './words.ts';

export type Choice = {
  readonly item: HTMLElement;
  readonly name: string;
  readonly path: string;
  readonly around: string;
  readonly country: Country | undefined;
  readonly areas: readonly Area[];
};

export const choiceAt = (path: string, { areas, countries }: Listing): Choice | undefined => {
  const country = countries.find((one) => one.path === path);
  if (country) {
    return { ...country, around: '', country: undefined };
  }
  const area = areas.find((one) => one.path === path);
  return (
    area && {
      ...area,
      areas: [area],
      country: countries.find(({ name }) => name === area.country),
    }
  );
};

export const placeAt = (hash: string, choice: Choice | undefined): Place | undefined =>
  choice?.areas.length === 1
    ? choice.areas[0]?.places.find(({ name }) => `#${slugOf(name)}` === decodeURIComponent(hash))
    : undefined;
