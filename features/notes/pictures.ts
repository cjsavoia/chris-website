import sharp from 'sharp';
import { entries } from './entries.ts';
import { imagesFolder, pictureName } from './picture-files.ts';

type Picture = { readonly address: string; readonly width: number; readonly height: number };

export const pictures = new Map<string, Picture>();

for (const { id } of entries) {
  const name = pictureName(id);
  if (name) {
    const { width, height } = await sharp(imagesFolder + name).metadata();
    pictures.set(id, { address: `/images/${name}`, width, height });
  }
}
