import { expect, test, watchClipboard } from '../../shared/test.ts';

test('a place says what and where it is, and its street copies the whole address', async ({
  page,
}) => {
  const copied = await watchClipboard(page);
  await page.goto('/map/providence#al-forno-restaurant');
  const place = page.locator('[data-picked]');
  await expect(place.locator('.about')).toHaveText(
    'Italian restaurant, the birthplace of grilled pizza',
  );
  await expect(place.locator('.where')).toHaveText(
    'Fox Point, Providence, Rhode Island, United States',
  );
  await place.getByRole('button', { name: 'Copy address' }).click();
  await expect(place.getByRole('button', { name: /Address copied/ })).toBeVisible();
  expect(await copied()).toBe('577 S Water St, Providence, RI 02903, United States');
});

test('a place without an address copies its name and where it is', async ({ page }) => {
  const copied = await watchClipboard(page);
  await page.goto('/map/galway-and-clare#cliffs-of-moher');
  const place = page.locator('[data-picked]');
  await expect(place.locator('.where')).toHaveText('Liscannor, County Clare, Ireland');
  await expect(place.getByText('Copy location')).toBeVisible();
  await place.getByRole('button', { name: 'Copy location' }).click();
  await expect(place.getByRole('button', { name: 'Location copied' })).toBeVisible();
  expect(await copied()).toBe('Cliffs of Moher, Liscannor, County Clare, Ireland');
});

test('a place that its name would not find copies its position', async ({ page }) => {
  const copied = await watchClipboard(page);
  await page.goto('/map/marthas-vineyard#wilsons-landing-boat-ramp');
  const place = page.locator('[data-picked]');
  await place.getByRole('button', { name: 'Copy location, 41.367, -70.55' }).click();
  expect(await copied()).toBe('41.367, -70.55');
});

test('every place on the map has something to copy', async ({ page }) => {
  await page.goto('/map');
  const places = page.locator('.areas [data-at]');
  await expect(places.first()).toBeAttached();
  await expect(
    page.locator('.areas ul [data-at]:is([data-copied=""], :not([data-copied]))'),
  ).toHaveCount(0);
});
