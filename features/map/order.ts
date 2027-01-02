import { type area, parts } from './tables.ts';

type Area = typeof area.$inferSelect;

export const hasCountries = (part: Area['part']): boolean =>
  part === 'Europe' || part === 'Canada, Mexico and beyond';

export const inOrder = (all: readonly Area[], countOf: (area: Area) => number): readonly Area[] => {
  const sizeOf = ({ part, country }: Area) =>
    hasCountries(part)
      ? all.filter((one) => one.country === country).reduce((sum, one) => sum + countOf(one), 0)
      : 0;
  return all.toSorted(
    (one, other) =>
      parts.indexOf(one.part) - parts.indexOf(other.part) ||
      sizeOf(other) - sizeOf(one) ||
      one.country.localeCompare(other.country) ||
      countOf(other) - countOf(one) ||
      one.name.localeCompare(other.name),
  );
};
