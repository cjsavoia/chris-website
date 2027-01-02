import type { Locator } from '@playwright/test';
import { choose } from '../../shared/settings/choose.ts';
import { expectSettings } from '../../shared/settings/expect-settings.ts';
import { expect, test } from '../../shared/test.ts';

expectSettings('/bookmarks', ['View', 'Layout', 'Tool', 'Speed']);

const measure = (part: Locator) =>
  part.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius);
    return { left, right, top, bottom, radius };
  });

test('Scan is dark and Drawing is light, whatever the device prefers', async ({ page }) => {
  const colors = () =>
    page.evaluate(() => {
      const { colorScheme } = getComputedStyle(document.documentElement);
      const { backgroundColor } = getComputedStyle(document.body);
      const link = document.querySelector('.cards a') ?? document.body;
      return [colorScheme.includes('only'), backgroundColor, getComputedStyle(link).color];
    });
  await page.goto('/bookmarks');
  for (const [view, ...shades] of [
    ['Scan, dark', 'rgb(5, 5, 5)', 'rgb(242, 242, 240)'],
    ['Drawing, light', 'rgb(244, 244, 242)', 'rgb(17, 17, 17)'],
  ] as const) {
    await choose(page, view);
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect.poll(colors, `${view} on a ${colorScheme} device`).toEqual([true, ...shades]);
    }
  }
});

test('a button in the search bar opens the settings, and a pick closes them', async ({ page }) => {
  await page.goto('/bookmarks');
  const opener = page.getByRole('button', { name: 'Settings' });
  const gripper = page.locator('[value="gripper"]');
  await expect(opener).toBeVisible();
  const [bar, button] = [await measure(page.getByRole('searchbox')), await measure(opener)];
  expect(button.left).toBeGreaterThan((bar.left + bar.right) / 2);
  expect(button.right).toBeCloseTo(bar.right, 1);
  await expect(gripper).toBeHidden();
  await opener.click();
  await page.keyboard.press('Escape');
  await expect(gripper).toBeHidden();
  await opener.click();
  await page.getByRole('heading', { name: 'Bookmarks' }).click();
  await expect(gripper).toBeHidden();
  await choose(page, 'Gripper');
  await expect(gripper).toBeHidden();
  await expect(gripper).toBeChecked();
});

test('every bar curves around its chosen pill with the same gap on each side', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  for (const [name, end] of [
    ['Topics', 'left'],
    ['Layout', 'right'],
    ['Tool', 'right'],
    ['View', 'right'],
  ] as const) {
    if (name === 'Layout') {
      await page.getByRole('button', { name: 'Settings' }).click();
    }
    const bar = page.getByLabel(name, { exact: true });
    const pills = bar.locator('.pill');
    const outer = await measure(bar);
    const inner = await measure(end === 'left' ? pills.first() : pills.last());
    const gaps = {
      top: inner.top - outer.top,
      bottom: outer.bottom - inner.bottom,
      end: Math.abs(outer[end] - inner[end]),
      radius: outer.radius - inner.radius,
    };
    for (const [side, gap] of Object.entries(gaps)) {
      expect(gap, `${name}, ${side}`).toBeCloseTo(4, 1);
    }
  }
});

test('each switch is a pair of equal halves, with its label outside', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  await page.getByRole('button', { name: 'Settings' }).click();
  const panel = await measure(page.locator('.settings'));
  for (const [name, options] of [
    ['Layout', ['List', 'Grid']],
    ['Tool', ['Laser', 'Gripper']],
    ['View', ['Scan, dark', 'Drawing, light']],
  ] as const) {
    const group = page.getByRole('radiogroup', { name });
    await expect(group.locator('> *')).toHaveCount(2);
    for (const option of options) {
      await expect(group.getByRole('radio', { name: option })).toHaveCount(1);
    }
    const bar = await measure(group);
    const [one, two] = [
      await measure(group.locator('.pill').first()),
      await measure(group.locator('.pill').last()),
    ];
    expect(one.right - one.left, `${name}, halves`).toBeCloseTo(two.right - two.left, 1);
    const label = await measure(page.getByText(name, { exact: true }));
    expect(label.right, `${name}, label`).toBeLessThanOrEqual(bar.left);
    expect(panel.radius - bar.radius, `${name}, curve`).toBeCloseTo(panel.right - bar.right, 1);
  }
});

test('on a phone, the bars, the panel and its button end at the same edge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  const opener = page.getByRole('button', { name: 'Settings' });
  const expectSameEdge = async (...parts: readonly Locator[]) => {
    for (const part of parts) {
      expect((await measure(part)).right).toBeCloseTo(370, 1);
    }
  };
  await expectSameEdge(page.getByRole('searchbox'), page.getByRole('group', { name: 'Topics' }));
  await opener.click();
  await expectSameEdge(page.locator('.settings'), opener);
});

test('on a phone, the topics grow into the settings and back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/bookmarks');
  const opener = page.getByRole('button', { name: 'Settings' });
  const topics = page.getByRole('group', { name: 'Topics' });
  const puzzles = topics.getByRole('button', { name: 'Puzzles' });
  const list = page.locator('.cards');
  const top = (await measure(list)).top;
  const closed = await measure(topics);
  await expect(puzzles).not.toBeInViewport({ ratio: 1 });
  await opener.click();
  const panel = page.locator('.settings');
  await expect.poll(async () => (await measure(panel)).bottom).toBeGreaterThan(closed.bottom + 150);
  const [outer, inner] = [await measure(panel), await measure(topics)];
  expect(inner.top).toBeGreaterThan(outer.top);
  expect(inner.bottom).toBeLessThan((await measure(page.locator('.switches'))).top);
  expect((await measure(list)).top, 'the list stays where it is').toBe(top);
  await puzzles.click();
  await expect.poll(() => measure(topics)).toEqual(closed);
  await expect(puzzles).toBeInViewport({ ratio: 0.99 });
});
