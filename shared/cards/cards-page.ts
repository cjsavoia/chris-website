import type { Page } from '@playwright/test';

export const list = (page: Page) => page.getByRole('list').getByRole('listitem');
export const picked = (page: Page) => page.locator('[data-picked]');
export const drawingIn = (page: Page, title: string) =>
  list(page).filter({ hasText: title }).locator('path');
