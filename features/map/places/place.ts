export const kinds = {
  travel: 'Travel',
  work: 'Work trip',
  company: 'Company visit',
  see: 'Sight',
  eat: 'Food',
  drink: 'Drinks',
  stay: 'Hotel',
  shop: 'Shop',
  other: 'Place',
} as const;
type Kind = keyof typeof kinds;

type Coordinates = readonly [latitude: number, longitude: number];
type WebAddress = `https://${string}`;

export type Place = {
  readonly name: string;
  readonly kind: Kind;
  readonly at: Coordinates;
  readonly city?: string;
  readonly state?: string;
  readonly country?: string;
  readonly cuisine?: string;
  readonly address?: string;
  readonly google?: string;
  readonly openStreetMap?: `${'node' | 'way' | 'relation'}/${number}`;
  readonly closed?: true;
  readonly site?: WebAddress;
  readonly book?: WebAddress;
  readonly rating?: 1 | 2 | 3 | 4 | 5;
  readonly note?: string;
};

export type Region = {
  readonly name: string;
  readonly places: readonly Place[];
};

export const slug = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '');

export const idOf = ({ name, city = '' }: Pick<Place, 'name' | 'city'>): string =>
  slug(`${name} ${city}`).replace(/^(?=\d)/, 'place-');
