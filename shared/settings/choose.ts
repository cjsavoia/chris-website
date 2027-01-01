import type { Page } from '@playwright/test';

export const choose = async (page: Page, option: string) => {
  const opener = page.getByRole('button', { name: 'Settings' });
  if ((await opener.getAttribute('aria-expanded')) === 'false') {
    await opener.click();
  }
  await page.getByRole('radio', { name: option }).check();
};
