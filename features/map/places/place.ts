export const kinds = {
  travel: 'Travel',
  work: 'Work trip',
  company: 'Company visit',
  eat: 'Eat',
  drink: 'Drink',
  stay: 'Stay',
} as const;
type Kind = keyof typeof kinds;

type Coordinates = readonly [latitude: number, longitude: number];
type WebAddress = `https://${string}`;

export type Place = {
  readonly name: string;
  readonly kind: Kind;
  readonly at: Coordinates;
  readonly city?: string;
  readonly site?: WebAddress;
  readonly book?: WebAddress;
  readonly rating?: 1 | 2 | 3 | 4 | 5;
  readonly note?: string;
};

export type Region = {
  readonly name: string;
  readonly places: readonly Place[];
};

export const idOf = ({ name }: { readonly name: string }): string =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '');
