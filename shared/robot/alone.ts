import { expect, type Page } from '@playwright/test';

export const room = { height: 9999, bottom: 9999 } as const;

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

export const makeWordsTransparent = (page: Page) =>
  page.evaluate(() => {
    for (const part of document.querySelectorAll<HTMLElement>('body > :not(.arm)')) {
      part.style.opacity = '0';
    }
  });

export const allowMotion = async (page: Page) => {
  await page.evaluate(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', () => {
      requestAnimationFrame(() => {
        document.documentElement.dataset.motion = 'allowed';
      });
    });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'allowed');
};

export const stopTime = (page: Page) =>
  page.evaluate(() => {
    let now = performance.now();
    let waiting: FrameRequestCallback[] = [];
    performance.now = () => now;
    window.requestAnimationFrame = (callback) => waiting.push(callback);
    document.addEventListener('pass-time', (event) => {
      now += event instanceof CustomEvent ? event.detail : 0;
      const due = waiting;
      waiting = [];
      for (const callback of due) {
        callback(now);
      }
    });
  });

export const passTime = (page: Page, milliseconds: number) =>
  page.evaluate((detail) => {
    document.dispatchEvent(new CustomEvent('pass-time', { detail }));
  }, milliseconds);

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
