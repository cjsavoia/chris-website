import { unitsPerDegree, type World } from './world.ts';

const size = { width: 1440, height: 720 } as const;
const steepness = 1.15;

export type Relief = typeof size & { readonly pixels: Uint8Array };

export const loadRelief = async (address: string, { shape }: World): Promise<Relief> => {
  const image = new Image();
  image.src = address;
  await image.decode().catch(() => undefined);
  if (image.naturalWidth === 0) {
    throw new Error(`${address} did not load.`);
  }
  const canvas = document.createElement('canvas');
  const { width, height } = Object.assign(canvas, size);
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const pixels = new Uint8Array(width * height * 4);
  if (!pen) {
    return { ...size, pixels };
  }
  pen.drawImage(image, 0, 0, width, height);
  const heights = pen.getImageData(0, 0, width, height).data;
  pen.clearRect(0, 0, width, height);
  const scale = width / 360 / unitsPerDegree;
  pen.setTransform(scale, 0, 0, scale, width / 2, height / 2);
  pen.fill(shape, 'evenodd');
  const land = pen.getImageData(0, 0, width, height).data;
  for (let index = 0; index < pixels.length; index += 4) {
    const up = Math.sqrt((heights[index] ?? 0) / 255) * steepness;
    pixels[index] = 255 * Math.min(up, 1);
    pixels[index + 1] = land[index + 3] ?? 0;
  }
  return { ...size, pixels };
};
