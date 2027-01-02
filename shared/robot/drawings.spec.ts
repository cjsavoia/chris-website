import { globSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('every drawing is one path of straight lines that the laser can etch', () => {
  for (const file of globSync('features/*/images/*.svg')) {
    const drawing = readFileSync(file, 'utf8');
    expect(drawing, file).toContain('viewBox="0 0 400 300"');
    expect(drawing, file).toMatch(/<title>[^<]+<\/title>/);
    expect(drawing.match(/<path/g), file).toHaveLength(1);
    expect(drawing, file).toMatch(/\sd="(?:M[\d.]+ [\d.]+(?:L[\d.]+ [\d.]+)+)+"/);
  }
});
