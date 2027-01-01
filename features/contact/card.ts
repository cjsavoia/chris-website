import { readFileSync } from 'node:fs';
import { home } from '../../shared/addresses.ts';
import { email, name, profiles, work } from './details.ts';

const longestLine = 75;
const picture = readFileSync(new URL('headshot.jpg', import.meta.url)).toString('base64');

const fold = (line: string): string => {
  const first = line.slice(0, longestLine);
  const rest = line.slice(longestLine).match(new RegExp(`.{1,${longestLine - 1}}`, 'g')) ?? [];
  return [first, ...rest].join('\r\n ');
};

export const card = `${[
  'BEGIN:VCARD',
  'VERSION:3.0',
  `N:${name.last};${name.first};;;`,
  `FN:${name.first} ${name.last}`,
  `ORG:${work.company}`,
  `TITLE:${work.title}`,
  `EMAIL;TYPE=INTERNET:${email}`,
  `URL:${home}/`,
  ...profiles.flatMap((profile, index) => [
    `item${index + 1}.URL:${profile.url}`,
    `item${index + 1}.X-ABLabel:${profile.name}`,
  ]),
  `PHOTO;ENCODING=b;TYPE=JPEG:${picture}`,
  'END:VCARD',
]
  .map(fold)
  .join('\r\n')}\r\n`;
