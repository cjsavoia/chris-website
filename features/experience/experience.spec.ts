import type { Page } from '@playwright/test';
import { choose } from '../../shared/settings/choose.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

const phone = { width: 390, height: 664 };

const at = (page: Page, name: string) =>
  page.locator('.jobs > li').filter({ has: page.getByRole('heading', { name }) });
const drawingAt = (page: Page, name: string) => at(page, name).locator('.drawing path');

test('a visitor reads every job with its titles and years, newest first', async ({ page }) => {
  await page.goto('/experience');
  const titlesAt = (name: string) => at(page, name).locator('.years');
  await expect(titlesAt('Universal Robots')).toHaveText([
    'Since 2025Global Head of UR+ Ecosystem',
    '2022 to 2025Head of Ecosystem - Americas',
    '2020 to 2022UR+ Ecosystem Manager',
    '2019 to 2020Sales Manager',
    '2018 to 2019Product Engineer',
  ]);
  await expect(titlesAt('f4 & See It Foundation')).toHaveText(
    'Since 2025Executive DirectorBoard MemberTreasurerClerk',
  );
  for (const job of await page.locator('.jobs > li').all()) {
    await expect(job.getByRole('definition').first()).toHaveText(/\S/);
    await expect(job.getByRole('term').first()).toHaveText(/\d{4}/);
  }
});

test('the robot draws every job on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1100 });
  await page.goto('/experience');
  await expect(drawingAt(page, 'Universal Robots')).toHaveCount(1);
  await expect(drawingAt(page, 'f4 & See It Foundation')).toHaveCount(1);
  await expect(drawingAt(page, 'Worcester Polytechnic Institute')).toHaveCount(0);
});

test('the bar over each job covers its years', async ({ page }) => {
  await page.goto('/experience');
  const ends = (name: string) =>
    at(page, name)
      .locator('.track')
      .evaluate((track) => {
        const whole = track.getBoundingClientRect();
        const bar = track.lastElementChild?.getBoundingClientRect() ?? whole;
        return [bar.left - whole.left, bar.right - whole.left].map((end) => end / whole.width);
      });
  const years = new Date().getFullYear() - 2007;
  for (const [name, joined, departed] of [
    ['Associated Press', 2007, 2019],
    ['LNA Laser Technology', 2014, 2018],
    ['Universal Robots', 2018, 2007 + years],
  ] as const) {
    const [start = 0, end = 0] = await ends(name);
    expect(start, name).toBeCloseTo((joined - 2007) / years, 1);
    expect(end, name).toBeCloseTo((departed - 2007) / years, 1);
  }
});

test('the robot draws each job as a visitor reaches it', async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto('/experience');
  await expect(drawingAt(page, 'Universal Robots')).toHaveCount(1);
  await expect(drawingAt(page, 'LNA Laser Technology')).toHaveCount(0);
  await at(page, 'LNA Laser Technology').evaluate((job) => job.scrollIntoView({ block: 'center' }));
  await expect(drawingAt(page, 'LNA Laser Technology')).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(drawingAt(page, 'Worcester Polytechnic Institute')).toHaveCount(1);
});

test('the robot draws the job under the mouse, and draws again with another tool', async ({
  page,
}) => {
  await page.setViewportSize(phone);
  await page.goto('/experience?tool=gripper');
  await expect(drawingAt(page, 'Universal Robots')).toHaveCount(1);
  await at(page, 'f4 & See It Foundation').hover();
  await expect(drawingAt(page, 'f4 & See It Foundation')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await choose(page, 'Laser');
  const again = drawingAt(page, 'Universal Robots');
  await expect.poll(() => again.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(again).toHaveCount(1);
});

test('without 3D graphics, every job still shows its drawing', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/experience');
  await expect(page.locator('.arm')).toBeHidden();
  for (const job of await page.locator('.jobs > li').all()) {
    await job.scrollIntoViewIfNeeded();
    await expect(job.locator('img')).toHaveJSProperty('complete', true);
    await expect(job.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  }
});
