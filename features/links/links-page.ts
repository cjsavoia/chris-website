import type { Page } from '@playwright/test';

export const list = (page: Page) => page.getByRole('list').getByRole('listitem');
export const picked = (page: Page) => page.locator('[data-picked]');
export const choose = async (page: Page, option: string) => {
  const opener = page.getByRole('button', { name: 'Settings' });
  if ((await opener.getAttribute('aria-expanded')) === 'false') {
    await opener.click();
  }
  await page.getByRole('radio', { name: option }).check();
};
export const drawingIn = (page: Page, title: string) =>
  list(page).filter({ hasText: title }).locator('path');

export const turnOffGraphics = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
