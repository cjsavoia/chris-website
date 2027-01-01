import { slugOf } from './words.ts';

export const filePath = (name: string): string => `/downloads/map/${slugOf(name)}.kml`;
