import { expect, test } from '../../shared/test.ts';
import { neighborhoods, places } from './groups.ts';

test('areas are in spaced capitals, and places are not', async ({ page }) => {
  await page.addInitScript(() => {
    const write = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function record(text, x, y) {
      const { dataset } = document.documentElement;
      const { width } = this.measureText(text);
      this.save();
      this.letterSpacing = '0px';
      const look = width > this.measureText(text).width ? 'spaced' : 'plain';
      this.restore();
      const seen = new Set((dataset[look] ?? '').split('|'));
      dataset[look] = [...seen.add(text)].join('|');
      write.call(this, text, x, y);
    };
  });
  const written = async (look: string) =>
    ((await page.locator('html').getAttribute(`data-${look}`)) ?? '').split('|');
  const areas = new Set(neighborhoods.map(({ name }) => name.toUpperCase()));
  const names = new Set(places.map(({ name }) => name));

  await page.goto('/map/providence');
  await expect.poll(() => written('spaced')).toContain('FEDERAL HILL');
  await expect(async () => {
    await page.getByRole('button', { name: 'Zoom in' }).click();
    const plain = await written('plain');
    expect(plain.filter((text) => names.has(text)).length).toBeGreaterThan(3);
  }).toPass();
  expect((await written('plain')).filter((text) => areas.has(text.toUpperCase()))).toEqual([]);
  const spaced = (await written('spaced')).filter((text) => text);
  expect(spaced).toEqual(spaced.map((text) => text.toUpperCase()));
});
