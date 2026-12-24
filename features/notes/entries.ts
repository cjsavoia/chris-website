import { readdirSync, readFileSync } from 'node:fs';
import { marked } from 'marked';
import { parse } from 'yaml';
import type { Html } from '../../shared/html.ts';
import { isTopic, type Topic, topics } from './topics.ts';

type Dated = { readonly id: string; readonly added: string; readonly topic: Topic };

export type Thought = Dated & { readonly thought: Html };

export type Find = Dated & {
  readonly title: string;
  readonly author: string;
  readonly link: string;
  readonly note?: string;
  readonly excerpt?: string;
  readonly original?: Html;
};

export type Entry = Thought | Find;

const folder = new URL('entries/', import.meta.url);
const fileName = /^(?<added>\d{4}-\d{2}-\d{2})-\d{4}-(?<id>[a-z\d-]+)\.md$/;
const trackingCode = /[?&](?:utm_|mc_|fbclid|gclid)/;
const layout = /^---\n(?<details>[\s\S]+?)\n---\n(?<body>[\s\S]*)$/;

const readEntry = (file: string): Entry => {
  const { added, id } = fileName.exec(file)?.groups ?? {};
  if (!(added && id)) {
    throw new Error(
      `${file}: name the file with its date and time, such as 2026-12-31-0930-short-name.md.`,
    );
  }
  const source = readFileSync(new URL(file, folder), 'utf8');
  const { details = '', body = '' } = layout.exec(source)?.groups ?? {};
  const fields: Record<string, unknown> = { ...parse(details) };
  const text = (field: string): string => {
    const value = fields[field];
    if (typeof value !== 'string') {
      throw new Error(`${file}: add a line "${field}: ..." between the two --- lines at the top.`);
    }
    return value.trim();
  };
  const topic = text('topic');
  if (!isTopic(topic)) {
    throw new Error(
      `${file}: "${topic}" is not a topic. Use ${Object.keys(topics).join(', ')}, or add it to topics.ts.`,
    );
  }
  const markdown = body.trim() && { markup: marked.parse(body, { async: false }) };
  if (!('link' in fields)) {
    if (!markdown) {
      throw new Error(`${file}: add a "link: ..." line, or write a thought below the --- lines.`);
    }
    return { id, added, topic, thought: markdown };
  }
  const link = text('link');
  if (trackingCode.test(link)) {
    throw new Error(
      `${file}: take the tracking code out of the link. It can identify who shared it.`,
    );
  }
  return {
    id,
    added,
    topic,
    title: text('title'),
    author: text('author'),
    link,
    ...('note' in fields && { note: text('note') }),
    ...('excerpt' in fields && { excerpt: text('excerpt') }),
    ...(markdown && { original: markdown }),
  };
};

export const entries: readonly Entry[] = readdirSync(folder).sort().reverse().map(readEntry);
