import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const imagesFolder = fileURLToPath(new URL('images/', import.meta.url));
export const shareImageName = (id: string): string => `shared/${id}.webp`;

export const pictureName = (id: string): string | undefined =>
  [`${id}.webp`, shareImageName(id)].find((name) => existsSync(imagesFolder + name));
