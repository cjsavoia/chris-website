import { choose } from '../../shared/settings/choose.ts';
import { expect, test, turnOffGraphics } from '../../shared/test.ts';

test('the robot draws the name, and draws it again with another tool', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const letters = page.getByRole('heading', { name: 'Chris Savoia' }).locator('path');
  await expect(letters).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await choose(page, 'Gripper');
  await expect.poll(() => letters.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(letters).toHaveCount(1);
});

test('the gripper writes the name a little at a time, with a pen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/?tool=gripper');
  const letters = page.getByRole('heading', { name: 'Chris Savoia' }).locator('path');
  await expect.poll(() => letters.count(), { timeout: 20_000 }).toBeGreaterThan(1);
  await expect(page.locator('.beam')).toBeHidden();
});

test('without 3D graphics, the name and the menu are there', async ({ page }) => {
  await turnOffGraphics(page);
  await page.goto('/');
  await expect(page.getByRole('img', { name: 'Chris Savoia' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('navigation').getByRole('link').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Legal' })).toBeVisible();
});
