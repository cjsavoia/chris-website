import type { Area, Country, Listing } from './listing.ts';

export type Choice = {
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
