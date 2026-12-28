import { count, eq, lt, sql } from 'drizzle-orm';
import { database } from '../../shared/database/database.ts';
import { expect, test } from '../../shared/test.ts';
import { note, noteMeaning, noteVector, topic } from './tables.ts';

test('a visitor gets from the homepage to the notes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Field notes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Field notes' })).toBeVisible();
});

test('every link on a note is secure, and every original opens', async ({ page }) => {
  await page.goto('/notes');
  const sources = page.locator('.notes-link');
  expect(await sources.count()).toBeGreaterThan(0);
  for (const source of await sources.all()) {
    await expect(source).toHaveAttribute('href', /^https:/);
  }
  for (const reader of await page.getByRole('main').getByRole('group').all()) {
    if (await reader.getByText('Read the original here').count()) {
      await expect(reader.getByRole('blockquote')).toBeHidden();
      await reader.getByText('Read the original here').click();
      await expect(reader.getByRole('blockquote')).toBeVisible();
    }
  }
});

test('choosing a topic shows only its notes, and All brings the rest back', async ({ page }) => {
  await page.goto('/notes');
  const items = page.locator('.notes-list > li');
  const total = await items.count();
  await page.getByRole('radio', { name: 'AI' }).check();
  const shown = items.filter({ visible: true });
  expect(await shown.count()).toBeLessThan(total);
  for (const item of await shown.all()) {
    await expect(item).toHaveAttribute('data-topic', 'ai');
  }
  await page.getByRole('radio', { name: 'All' }).check();
  await expect(shown).toHaveCount(total);
});

test('searching finds notes by what they say and what they link to', async ({ page }) => {
  await page.goto('/notes');
  const shown = page.locator('.notes-list > li').filter({ visible: true });
  const total = await shown.count();
  const search = page.getByRole('searchbox', { name: 'Search' });
  await search.fill('WINDUP robots');
  await expect(shown).toHaveCount(1);
  await expect(shown.getByRole('heading')).toHaveText('PID controllers');
  await search.fill('nothing says this');
  await expect(shown).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('No notes match.');
  await search.fill('');
  await expect(shown).toHaveCount(total);
});

test('a related note opens, even when the search hides it', async ({ page }) => {
  await page.goto('/notes');
  await page.getByRole('searchbox', { name: 'Search' }).fill('spacecraft wisdom');
  const related = page.locator('.notes-related a:visible').first();
  const target = await related.getAttribute('href');
  await expect(page.locator(`.notes-list > li${target}`)).toBeHidden();
  await related.click();
  await expect(page.locator(`.notes-list > li${target}`)).toBeInViewport();
});

test('every topic has enough notes to be worth choosing', async () => {
  const small = await database
    .select({ topic: topic.id })
    .from(topic)
    .leftJoin(note, eq(note.topic, topic.id))
    .groupBy(topic.id)
    .having(lt(count(note.id), 3));
  expect(small, 'Put these notes in a broader topic.').toEqual([]);
});

test('every note is measured as it reads now', async () => {
  const outdated = await database
    .select({ note: noteMeaning.note })
    .from(noteMeaning)
    .leftJoin(noteVector, eq(noteVector.note, noteMeaning.note))
    .where(sql`${noteVector.measured} is distinct from md5(${noteMeaning.text})`);
  expect(outdated, 'Run `npm run db:measure` and commit the file it writes.').toEqual([]);
});
