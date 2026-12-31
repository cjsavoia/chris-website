import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { turnOffGraphics } from './links-page.ts';

const topicsOf = (page: Page) => page.getByRole('group', { name: 'Topics' });

test.beforeEach(async ({ page }) => {
  await turnOffGraphics(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
});

test('the topics never slide past either end, even where a browser would allow it', async ({
  page,
}) => {
  const topics = topicsOf(page);
  const line = topics.getByRole('paragraph');
  await line.evaluate((element) => {
    const slide = element.scrollTo.bind(element);
    element.scrollTo = (options?: ScrollToOptions | number) => {
      const left = typeof options === 'object' ? (options.left ?? 0) : 0;
      const furthest = element.scrollWidth - element.clientWidth;
      element.dataset.outside = String(left < 0 || left > furthest);
      element.dataset.slides = String(Number(element.dataset.slides ?? 0) + 1);
      slide({ left, behavior: 'instant' });
    };
  });
  let slides = 0;
  const expectInside = async (step: string) => {
    slides += 1;
    await expect(line, step).toHaveAttribute('data-slides', String(slides));
    await expect(line, step).toHaveAttribute('data-outside', 'false');
  };
  for (const name of ['All', 'AI', 'Stories', 'Puzzles', 'AI']) {
    await topics.getByRole('button', { name, exact: true }).dispatchEvent('click');
    await expectInside(name);
  }
  for (const arrow of ['.after', '.after', '.after', '.before', '.before', '.before']) {
    await topics.locator(arrow).dispatchEvent('click');
    await expectInside(arrow);
  }
  expect(await line.evaluate(({ scrollLeft }) => scrollLeft)).toBe(0);
});

test('an arrow brings the first topic that was cut off fully into view', async ({ page }) => {
  const topics = topicsOf(page);
  const learning = topics.getByRole('button', { name: 'Learning' });
  await expect(learning).not.toBeInViewport({ ratio: 1 });
  await topics.locator('.after').click();
  await expect(learning).toBeInViewport({ ratio: 0.99 });
  await expect(topics.locator('.after')).toBeHidden();
  await topics.locator('.before').click();
  await expect(topics.getByRole('button', { name: 'All' })).toBeInViewport({ ratio: 0.99 });
});

test('a chosen topic stays readable under the mouse', async ({ page }) => {
  const chosen = topicsOf(page).getByRole('button', { name: 'AI', exact: true });
  await chosen.click();
  await chosen.hover();
  await expect(chosen).toHaveCSS('background-color', 'rgb(17, 17, 17)');
  await expect(chosen).toHaveCSS('color', 'rgb(244, 244, 242)');
});
