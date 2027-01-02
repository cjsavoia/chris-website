import type { Page } from '@playwright/test';
import { expect, test } from '../../shared/test.ts';
import { places } from './groups.ts';

const heading = (page: Page, name: string) => page.locator('.areas').getByRole('button', { name });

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
    const expanded = page.locator('.areas [aria-expanded="true"]');
    const opened = (kind: 'data-top' | 'data-inner') =>
      page
        .locator(`.areas > [${kind}]`)
        .filter({ visible: true })
        .evaluateAll(
          (all, attribute) => [...new Set(all.map((item) => item.getAttribute(attribute)))],
          kind === 'data-top' ? kind : 'data-group',
        );
    const tap = async (title: string) => {
      await heading(page, title).click();
      await expect(heading(page, title)).toBeInViewport({ ratio: 0.95 });
      const isCovered = await heading(page, title).evaluate((button) => {
        const { x, y, height } = button.getBoundingClientRect();
        return !button.contains(document.elementFromPoint(x + 20, y + height / 2));
      });
      expect(isCovered, title).toBe(false);
    };
    for (const [part, inside] of [
      ['Europe', ['France', 'Italy', 'Spain']],
      ['Latin America', ['Mexico']],
      ['United States', ['South', 'New England', 'Pacific Northwest']],
    ] as const) {
      await tap(part);
      await expect(expanded).toHaveText(new RegExp(part));
      expect(await opened('data-top')).toEqual([part]);
      expect(await opened('data-inner')).toEqual([]);
      for (const group of inside) {
        await tap(group);
        await expect(expanded).toHaveText([new RegExp(part), new RegExp(group)]);
        expect(await opened('data-inner')).toEqual([group]);
      }
    }
    await heading(page, 'Pacific Northwest').click();
    await expect(expanded).toHaveText(/United States/);
    await heading(page, 'United States').click();
    await expect(expanded).toHaveCount(0);
  });
}
