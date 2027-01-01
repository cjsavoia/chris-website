import type { Page } from '@playwright/test';

export type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export const showOnlyRobot = (page: Page, isAlone: boolean) =>
  page.evaluate((alone) => {
    for (const part of document.querySelectorAll<HTMLElement>('body > :not(.arm)')) {
      part.style.visibility = alone ? 'hidden' : '';
    }
  }, isAlone);

export const forgetWords = (page: Page) =>
  page.evaluate(() => {
    const note = document.createElement('p');
    document.querySelector('main')?.append(note);
    note.hidden = true;
    return new Promise<void>((done) => {
      requestAnimationFrame(() => {
        note.remove();
        done();
      });
    });
  });

export const readPixels = async (
  page: Page,
  boxes: readonly Box[],
  measure: (pixels: Uint8ClampedArray, index: number) => number,
): Promise<readonly number[]> => {
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64');
  const bytes = await page.evaluate(
    async ([data, all]) => {
      const file = Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0));
      const image = await createImageBitmap(new Blob([file]));
      const canvas = new OffscreenCanvas(image.width, image.height);
      const pen = canvas.getContext('2d');
      pen?.drawImage(image, 0, 0);
      return all.map(({ x, y, width, height }) => {
        const pixels = pen?.getImageData(x, y, width, height).data ?? [];
        return btoa(Array.from(pixels, (value) => String.fromCharCode(value)).join(''));
      });
    },
    [picture, boxes] as const,
  );
  return bytes.map((data, index) =>
    measure(new Uint8ClampedArray(Buffer.from(data, 'base64')), index),
  );
};
