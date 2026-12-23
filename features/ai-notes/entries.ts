import { readdirSync, readFileSync } from 'node:fs';
import { marked } from 'marked';
import { parse } from 'yaml';
import type { Html } from '../../shared/html.ts';

export type Entry = {
  readonly added: string;
  readonly title: string;
  readonly author: string;
  readonly link: string;
  readonly note?: string;
  readonly original?: Html;
};

const folder = new URL('entries/', import.meta.url);
const layout = /^---\n(?<details>[\s\S]+?)\n---\n(?<original>[\s\S]*)$/;

const readEntry = (file: string): Entry => {
  const source = readFileSync(new URL(file, folder), 'utf8');
  const { details = '', original = '' } = layout.exec(source)?.groups ?? {};
  const fields: Record<string, unknown> = { ...parse(details) };
  const text = (field: string): string => {
    const value = fields[field];
    if (typeof value !== 'string') {
      throw new Error(`${file}: add a line "${field}: ..." between the two --- lines at the top.`);
    }
    return value;
  };
  return {
    added: file.slice(0, '2026-12-31'.length),
    title: text('title'),
    author: text('author'),
    link: text('link'),
    ...('note' in fields && { note: text('note') }),
    ...(original.trim() && { original: { markup: marked.parse(original, { async: false }) } }),
  };
};

export const entries: readonly Entry[] = readdirSync(folder).sort().reverse().map(readEntry);
