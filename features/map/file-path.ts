import { slugOf } from './words.ts';

export const neighborhoodsPath = '/downloads/map/neighborhoods.json';

export const filePath = (name: string): string => `/downloads/map/${slugOf(name)}.kml`;
