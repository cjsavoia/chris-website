import { readFile } from 'node:fs/promises';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';
import { list } from './links-page.ts';

test('a visitor can take every link along, in a file that browsers import', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/bookmarks?layout=grid');
  const links = list(page).getByRole('link');
  const wanted = await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  const topics = await page.locator('[data-topic].pill').allTextContents();
  const saving = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Export bookmarks' }).click();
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
