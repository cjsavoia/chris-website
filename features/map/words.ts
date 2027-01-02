export const slugOf = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .toLowerCase();

export const shortOf = (name: string): string => name.split(', ')[0] ?? name;

export const addressOf = (name: string): string => `/map/${slugOf(name)}`;

export const countOf = (count: number): string =>
  count > 0 ? `${count} ${count === 1 ? 'place' : 'places'}` : '';
