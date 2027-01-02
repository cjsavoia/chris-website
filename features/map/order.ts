import { type area, home, parts } from './tables.ts';

type Area = typeof area.$inferSelect;

export const topOf = ({ country, part }: Area): string => (country === home ? home : part);
export const groupOf = ({ country, part }: Area): string => (country === home ? part : country);

export const inOrder = (all: readonly Area[], countOf: (area: Area) => number): readonly Area[] => {
  const tops = [home, ...parts];
  const byCount = (nameOf: (area: Area) => string) => (one: Area, other: Area) => {
    const sizeOf = (wanted: string) =>
      all.filter((each) => nameOf(each) === wanted).reduce((sum, each) => sum + countOf(each), 0);
    const [name, next] = [nameOf(one), nameOf(other)];
    return sizeOf(next) - sizeOf(name) || name.localeCompare(next);
  };
  const byGroup = byCount(groupOf);
  const byState = byCount(({ within }) => within);
  const byName = byCount(({ name }) => name);
  return all.toSorted(
    (one, other) =>
      tops.indexOf(topOf(one)) - tops.indexOf(topOf(other)) ||
      byGroup(one, other) ||
      byState(one, other) ||
      byName(one, other),
  );
};
