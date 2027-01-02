import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';

const globe = (page: Page) => page.locator('.globe');
const card = (page: Page) => page.locator('.slot [data-picked]');
const isStill = (page: Page) => expect(page.locator('.globe canvas')).toHaveAttribute('data-still');
const edgesOf = async (part: Locator) => {
  const { y = 0, height = 0 } = (await part.boundingBox()) ?? {};
  return { top: y, bottom: y + height };
};
const mapShown = async (page: Page, height: number) => {
  const map = await edgesOf(globe(page));
  return (map.bottom - (await edgesOf(page.locator('.words'))).bottom) / height;
};
const swipe = (part: Locator, distance: number, milliseconds: number) =>
  part.evaluate(
    async (element, [far = 0, time = 0]) => {
      const steps = 8;
      const { left, top } = element.getBoundingClientRect();
      const kept: boolean[] = [];
      const touch = (name: string, step: number) => {
        const spot = { clientX: left + 40, clientY: top + 60 + (far * step) / steps };
        const event = new Event(name, { bubbles: true, cancelable: true });
        Object.assign(event, { touches: name === 'touchend' ? [] : [spot] });
        element.dispatchEvent(event);
        return event.defaultPrevented;
      };
      touch('touchstart', 0);
      for (let step = 1; step <= steps; step++) {
        await new Promise((resolve) => setTimeout(resolve, time / steps));
        kept.push(touch('touchmove', step));
      }
      touch('touchend', steps);
      return kept;
    },
    [distance, milliseconds],
  );

for (const [width, height] of [
  [390, 664],
  [320, 568],
] as const) {
  test(`on a phone ${width} wide, the map has half the screen, and room is left with a card`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/map/boston');
    await isStill(page);
    expect(await mapShown(page, height)).toBeGreaterThanOrEqual(0.5);
    await page.goto('/map/boston#neptune-oyster');
    await expect(card(page)).toBeVisible();
    await expect.poll(() => mapShown(page, height)).toBeLessThan(0.45);
    expect(await mapShown(page, height)).toBeGreaterThanOrEqual(0.38);
    await expect
      .poll(async () => (await edgesOf(card(page))).top)
      .toBeGreaterThanOrEqual((await edgesOf(globe(page))).bottom);
  });
}

test.describe('on a phone', () => {
  test.beforeEach(({ page }) => page.setViewportSize({ width: 390, height: 664 }));

  test('the map stays in view and shrinks while the list scrolls', async ({ page }) => {
    for (const path of ['/map', '/map/united-states', '/map/boston']) {
      await page.goto(path);
      await isStill(page);
      const full = (await edgesOf(globe(page))).bottom;
      await page.evaluate(() => scrollTo({ top: 60, behavior: 'instant' }));
      expect((await edgesOf(globe(page))).bottom).toBeCloseTo(full - 60, 0);
      await page.evaluate(() => scrollTo({ top: 500, behavior: 'instant' }));
      const { bottom } = await edgesOf(globe(page));
      expect(bottom / 664, path).toBeGreaterThan(0.33);
      expect(bottom / 664, path).toBeLessThan(0.5);
      await expect(page.locator('.words')).toBeInViewport({ ratio: 1 });
    }
  });

  test('a card opened deep in the list is under the map, and closing leads back there', async ({
    page,
  }) => {
    await page.goto('/map/boston');
    await isStill(page);
    const place = page.locator('.areas ul li:visible').nth(40);
    await place.evaluate((item) => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const scroll = await page.evaluate(() => scrollY);
    expect(scroll).toBeGreaterThan(1000);
    await place.getByRole('link').click();
    await expect(card(page)).toBeInViewport({ ratio: 1 });
    await expect(globe(page)).toBeInViewport({ ratio: 1 });
    await card(page).getByRole('button', { name: 'Close' }).click();
    await expect(card(page)).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
  });

  test('a swipe down closes the card, and any other swipe is left to the page', async ({
    page,
  }) => {
    await page.goto('/map/boston');
    await isStill(page);
    await page.getByRole('link', { name: 'Neptune Oyster' }).click();
    await expect(card(page)).toBeVisible();
    expect(await swipe(card(page), -120, 80)).not.toContain(true);
    expect(await swipe(card(page), 40, 400)).not.toContain(false);
    await expect(card(page)).toBeVisible();
    await expect
      .poll(async () => page.locator('.slot').evaluate((slot) => slot.style.translate))
      .toBe('');
    expect(await swipe(card(page), 130, 200)).not.toContain(false);
    await expect(card(page)).toHaveCount(0);
    await expect(page).toHaveURL('/map/boston');
  });

  test('a chosen filter shows on its button once the filters are folded away', async ({ page }) => {
    await page.goto('/map/boston');
    const opener = page.getByRole('button', { name: 'Settings' });
    const filter = page.getByRole('button', { name: /^Drinks/ });
    await expect(filter).toBeHidden();
    await opener.click();
    await filter.click();
    await expect(filter).toBeHidden();
    const [dot, amber] = await opener.evaluate((button) => {
      const { backgroundColor } = getComputedStyle(button, '::after');
      return [backgroundColor, getComputedStyle(button).getPropertyValue('--amber')];
    });
    expect(dot).toBe(amber);
  });
});

test('the menu stays in view once the robot has left', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/map');
  await page.locator('.areas').getByRole('link', { name: 'Boston' }).first().click();
  await page.goBack();
  await expect(page.locator('.arm')).toHaveAttribute('hidden');
  await expect(page.getByRole('heading', { name: 'Map', level: 1 })).toBeInViewport();
  await isStill(page);
  await page.waitForFunction(() => document.getAnimations().length === 0);
  const { x = 0, y = 0 } = (await page.getByRole('button', { name: 'Menu' }).boundingBox()) ?? {};
  const lines = { x: x + 10, y: y + 10, width: 24, height: 24 };
  const seen = await page.screenshot({ clip: lines, caret: 'initial' });
  await globe(page).evaluate((map) => map.remove());
  expect(
    seen.equals(await page.screenshot({ clip: lines, caret: 'initial' })),
    'nothing covers it',
  ).toBe(true);
});
