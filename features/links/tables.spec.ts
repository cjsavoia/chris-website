import { expect, test } from '@playwright/test';
import { database } from '../../shared/database/database.ts';
import { addRows } from '../../shared/database/rows.ts';

const start = 'insert into link (title, topic, drawing, summary, url) values';
const row = `  (
    'Ask a Blacksmith', 'Learning', 'anvil',
    'How to choose, heat and shape your first piece of steel.',
    'https://www.example.com/steel'
  )`;
const add = (rows: string) => addRows(database.$client, 'content.sql', `${start}\n${rows};\n`);

test('a new bookmark is one row', async () => {
  await add(row);
  await database.$client.exec(`delete from link where drawing = 'anvil'`);
});

for (const [mistake, from, to, message] of [
  ['an unknown topic', 'Learning', 'Lerning', '3: "Lerning" is not a link topic. Choose from AI, '],
  ['no topic', " 'Learning',", '', 'This row has a value too many or too few.'],
  ['no title', "'Ask a Blacksmith'", 'null', '4: This link needs a title.'],
  ['an empty title', 'Ask a Blacksmith', '', '3: The link title must not be empty.'],
  ['a straight apostrophe', 'Ask a', "Ask a''", '4: The link title must have curly quotes.'],
  ['an unescaped apostrophe', 'Ask a', "Ask' a", '3: syntax error at or near "a". Look for'],
  ['a space too many', 'Ask a', ' Ask a', '4: The link title must not have extra spaces.'],
  ['a summary without a period', 'steel.', 'steel', 'must be 10 to 90 letters and a period.'],
  ['a long summary', 'How to', 'How to'.repeat(9), 'must be 10 to 90 letters and a period.'],
  ['an address without https', 'https', 'http', '4: The link url must start with https.'],
  ['half an address', 'www.example.com/steel', 'steel', 'url must be a whole address.'],
  ['a tracking code', '/steel', '/steel?utm_source=me', 'must not carry a tracking code.'],
  ['a file name with its ending', 'anvil', 'anvil.svg', 'must be small letters digits and dashes.'],
  [
    'a title that is taken',
    'Ask a Blacksmith',
    'Coding Machines',
    '3: This link is already there.',
  ],
  [
    'an address that is taken, written differently',
    'www.example.com/steel',
    'www.ringwatchers.com/articles/',
    '5: This link is already there.',
  ],
] as const) {
  test(`a bookmark with ${mistake} is refused, with the line and the reason`, async () => {
    const wrong = row.replace(from, to);
    expect(wrong).not.toBe(row);
    await expect(add(wrong)).rejects.toThrow(message);
  });
}

test('a missing comma between two bookmarks is pointed out', async () => {
  await expect(add(`${row}\n${row}`)).rejects.toThrow(
    'content.sql:7: syntax error at or near "(". Look for a missing comma just before',
  );
});
