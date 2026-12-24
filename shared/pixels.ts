import type { Locator } from '@playwright/test';

export const countPixels = async (place: Locator, wanted: 'golden' | 'purple'): Promise<number> => {
  const picture = await place.screenshot();
  return place.page().evaluate(
    async ({ bytes, color }) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
      const pen = new OffscreenCanvas(image.width, image.height).getContext('2d');
      pen?.drawImage(image, 0, 0);
      const colors = pen?.getImageData(0, 0, image.width, image.height).data ?? [];
      let count = 0;
      for (let index = 0; index < colors.length; index += 4) {
        const [red = 0, green = 0, blue = 0] = colors.slice(index, index + 3);
        const [strong, weak] = color === 'golden' ? [green, blue] : [Math.min(red, blue), green];
        count += strong - weak > 40 && red >= weak ? 1 : 0;
      }
      return count;
    },
    { bytes: [...picture], color: wanted },
  );
};
