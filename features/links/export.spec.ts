import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { list } from '../../shared/cards/cards-page.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

const exporter = (page: Page) => page.getByRole('link', { name: 'Export bookmarks' });

test('a visitor can take every link along, in a file that browsers import', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks?layout=grid');
  const links = list(page).getByRole('link');
  const wanted = await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  const topics = await page.locator('[data-topic].pill').allTextContents();
  const saving = page.waitForEvent('download');
  await exporter(page).click();
  const download = await saving;
  expect(download.suggestedFilename()).toBe('chris-savoia-bookmarks.html');
  const content = await readFile(await download.path(), 'utf8');
  expect(content).toMatch(/^<!DOCTYPE NETSCAPE-Bookmark-file-1>\n/);
  await page.setContent(content);
  const saved = page.locator('dt > a');
  const addresses = await saved.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  expect(addresses.sort()).toEqual(wanted.sort());
  await expect(page.locator('h3')).toHaveText([
    'Bookmarks by Chris Savoia',
    ...topics.filter((topic) => topic !== 'All'),
  ]);
});

test('the settings offer the same file, after the speed', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks');
  const opener = page.getByRole('button', { name: 'Settings' });
  await opener.click();
  const link = page.locator('.switches').locator(exporter(page));
  await expect(page.locator('.switches > :last-child')).toHaveText('Export bookmarks');
  const saving = page.waitForEvent('download');
  await link.click();
  expect((await saving).suggestedFilename()).toBe('chris-savoia-bookmarks.html');
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
});

test('at the bottom of the page, the export button flies there from the settings', async ({
  page,
}) => {
  await turnOffGraphics(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const { animate } = Element.prototype;
    Element.prototype.animate = function slowly(frames, options) {
      const animation = animate.call(this, frames, options);
      if (this.matches('.export a')) {
        animation.pause();
      }
      return animation;
    };
  });
  await page.goto('/bookmarks');
  const place = page.locator('.export');
  await expect(place).toHaveCSS('opacity', '0');
  await place.scrollIntoViewIfNeeded();
  await expect(place).toHaveCSS('opacity', '1');
  const middle = async (selector: string) => {
    const {
      x = 0,
      y = 0,
      width = 0,
      height = 0,
    } = (await page.locator(selector).boundingBox()) ?? {};
    return [x + width / 2, y + height / 2].map(Math.round);
  };
  const [link, opener] = [await middle('.export a'), await middle('.opener')];
  expect(
    Math.hypot((link[0] ?? 0) - (opener[0] ?? 0), (link[1] ?? 0) - (opener[1] ?? 0)),
  ).toBeLessThan(40);
});

test('without motion, the export button is simply there', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks');
  await expect(page.locator('.export')).toHaveCSS('opacity', '1');
  expect(await page.locator('.export a').evaluate((link) => link.getAnimations().length)).toBe(0);
});
