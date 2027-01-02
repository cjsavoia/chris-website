import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { places } from './groups.ts';
import { parts } from './tables.ts';

const heading = (page: Page, name: string) =>
  page.locator('.areas').getByRole('button', { name, exact: false });

test('what a place is comes first, with its icon or color, and then his note, word for word', async ({
  page,
}) => {
  await page.goto('/map');
  const rows = await page.locator('.areas [data-at]').evaluateAll((all) =>
    all.map((item) => {
      const [about, note] = [item.querySelector('.about'), item.querySelector('.note')];
      return {
        name: item.querySelector('a')?.textContent.trim(),
        note: note?.textContent,
        isMarked: Boolean(about?.querySelector('.food, .dot')),
        isFirst: !note || about?.nextElementSibling === note,
      };
    }),
  );
  expect(rows.filter(({ isMarked, isFirst }) => !(isMarked && isFirst))).toEqual([]);
  const notes = places.flatMap(({ note }) => note ?? []);
  expect(rows.flatMap(({ note }) => note ?? []).toSorted()).toEqual(notes.toSorted());

  await page.goto('/map/boston');
  const row = page.locator('.areas li', { hasText: 'If you can get a table' }).last();
  const about = row.locator('.about');
  await expect(about).toHaveText('Italian restaurant');
  await expect(about.locator('svg')).toBeVisible();
  const topOf = async (part: string) => (await page.locator(part).boundingBox())?.y ?? 0;
  await row.getByRole('link').click();
  await expect(page.locator('[data-picked] .note')).toHaveText('If you can get a table');
  expect(await topOf('[data-picked] .about')).toBeLessThan(await topOf('[data-picked] .note'));
});

for (const [name, size] of Object.entries({
  phone: { width: 390, height: 664 },
  desktop: { width: 1280, height: 720 },
})) {
  test(`on a ${name}, only one part of the list is open, and the one just tapped stays in view`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/map');
    await expect(page.locator('.globe canvas')).toHaveAttribute('data-still');
    for (const part of [...parts.slice(1), ...parts.slice(0, 1)]) {
      await heading(page, part).click();
      await expect(page.locator('.areas [aria-expanded="true"]')).toHaveText(new RegExp(part));
      const open = await page
        .locator('.areas > [data-part]')
        .filter({ visible: true })
        .evaluateAll((all) => [...new Set(all.map((item) => (item as HTMLElement).dataset.part))]);
      expect(open).toEqual([part]);
      await expect(heading(page, part)).toBeInViewport({ ratio: 0.95 });
      const isCovered = await heading(page, part).evaluate((button) => {
        const { x, y, height } = button.getBoundingClientRect();
        return !button.contains(document.elementFromPoint(x + 20, y + height / 2));
      });
      expect(isCovered, part).toBe(false);
    }
    const last = heading(page, parts[0]);
    await last.click();
    await expect(page.locator('.areas [aria-expanded="true"]')).toHaveCount(0);
  });
}
